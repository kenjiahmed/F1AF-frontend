package com.f1afapp.backend.config;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.f1afapp.backend.model.Circuit;
import com.f1afapp.backend.model.Driver;
import com.f1afapp.backend.model.Team;
import com.f1afapp.backend.repository.CircuitRepository;
import com.f1afapp.backend.repository.DriverRepository;
import com.f1afapp.backend.repository.TeamRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.InputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.*;

/**
 * Simple data seeder that reads team and driver JSON files from
 * classpath:/data/teams.json and classpath:/data/drivers.json and
 * persists them into the database.
 *
 * Disabled by default. Enable by setting `app.data-seed.enabled=true`
 * (for local/dev usage only).
 */
@Component
@ConditionalOnProperty(prefix = "app.data-seed", name = "enabled", havingValue = "true")
public class DataSeeder {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final TeamRepository teamRepository;
    private final DriverRepository driverRepository;
    private final CircuitRepository circuitRepository;
    private final ObjectMapper objectMapper;

    public DataSeeder(TeamRepository teamRepository, DriverRepository driverRepository, CircuitRepository circuitRepository, ObjectMapper objectMapper) {
        this.teamRepository = teamRepository;
        this.driverRepository = driverRepository;
        this.circuitRepository = circuitRepository;
        this.objectMapper = objectMapper;
    }

    @EventListener(ApplicationReadyEvent.class)
    @Transactional
    public void seedOnStartup() {
        log.info("DataSeeder: app.data-seed.enabled=true -> starting seeding process");
        try {
            Map<Long, Team> idToTeam = seedTeams();
            seedDrivers(idToTeam);
            seedCircuits();
            log.info("DataSeeder: seeding complete");
        } catch (Exception ex) {
            log.error("DataSeeder: failed to seed data", ex);
        }
    }

    private Map<Long, Team> seedTeams() throws Exception {
        ClassPathResource teamsRes = new ClassPathResource("data/teams.json");
        Map<Long, Team> originalIdToSaved = new HashMap<>();
        if (!teamsRes.exists()) {
            log.warn("DataSeeder: teams.json not found in classpath (src/main/resources/data/teams.json). Skipping teams seeding.");
            return originalIdToSaved;
        }
        try (InputStream is = teamsRes.getInputStream()) {
            JsonNode root = objectMapper.readTree(is);
            if (!root.isArray()) {
                log.warn("DataSeeder: teams.json root is not an array. Skipping.");
                return originalIdToSaved;
            }
            for (JsonNode node : root) {
                Long origId = safeLong(node.get("id"));
                String name = safeText(node.get("name"));
                if (name == null || name.isBlank()) {
                    log.warn("DataSeeder: skipping team entry without name: {}", node);
                    continue;
                }

                // If a team with same name already exists, reuse it (idempotent)
                Optional<Team> existing = teamRepository.findByName(name);
                Team saved;
                if (existing.isPresent()) {
                    saved = existing.get();
                    log.info("DataSeeder: team '{}' already exists (id={}), reusing", name, saved.getId());
                } else {
                    Team t = Team.builder()
                            .name(name)
                            .logoUrl(safeText(node.get("logoUrl"), safeText(node.get("logo"))))
                            .base(safeText(node.get("base")))
                            .firstTeamEntry(safeInteger(node.get("first_team_entry")))
                            .worldChampionships(safeInteger(node.get("world_championships")))
                            .polePositions(safeInteger(node.get("pole_positions")))
                            .president(safeText(node.get("president")))
                            .director(safeText(node.get("director")))
                            .technicalManager(safeText(node.get("technical_manager")))
                            .chassis(safeText(node.get("chassis")))
                            .engine(safeText(node.get("engine")))
                            .tyres(safeText(node.get("tyres")))
                            .build();

                    saved = teamRepository.save(t);
                    log.info("DataSeeder: saved team {} (origId={})", saved.getName(), origId);
                }

                if (origId != null) originalIdToSaved.put(origId, saved);
            }
        }
        return originalIdToSaved;
    }

    private void seedDrivers(Map<Long, Team> idToTeam) throws Exception {
        ClassPathResource driversRes = new ClassPathResource("data/drivers.json");
        if (!driversRes.exists()) {
            log.warn("DataSeeder: drivers.json not found in classpath (src/main/resources/data/drivers.json). Skipping drivers seeding.");
            return;
        }

        try (InputStream is = driversRes.getInputStream()) {
            JsonNode root = objectMapper.readTree(is);
            if (!root.isArray()) {
                log.warn("DataSeeder: drivers.json root is not an array. Skipping.");
                return;
            }

            for (JsonNode node : root) {
                String fullName = safeText(node.get("fullName"), safeText(node.get("name")));
                if (fullName == null || fullName.isBlank()) {
                    log.warn("DataSeeder: skipping driver entry without fullName: {}", node);
                    continue;
                }

                // --- Check if driver exists ---
                Driver driver = driverRepository.findByFullName(fullName).orElse(Driver.builder().fullName(fullName).build());

                // --- Update fields ---
                driver.setNumber(safeInteger(node.get("number")));
                driver.setCountry(safeText(node.get("country"), safeText(node.get("nationality"))));
                driver.setPhotoUrl(safeText(node.get("photoUrl"), safeText(node.get("photo"), safeText(node.get("image")))));
                driver.setCareerStats(node.has("careerStats") ? node.get("careerStats").toString()
                        : node.has("career") ? node.get("career").toString() : driver.getCareerStats());

                // --- Team mapping ---
                Long teamOrigId = safeLong(node.get("teamId"));
                Team team = null;
                if (teamOrigId != null) team = idToTeam.get(teamOrigId);

                if (team == null) {
                    String teamName = safeText(node.get("teamName"), safeText(node.get("team")));
                    if ((teamName == null || teamName.isBlank()) && node.has("teams_history") && node.get("teams_history").isArray()) {
                        JsonNode history = node.get("teams_history");
                        String found = null;
                        for (JsonNode th : history) {
                            if (th.has("season") && th.get("season").asInt() == 2025 && th.has("team")) {
                                found = th.get("team").asText();
                                break;
                            }
                        }
                        if (found == null && history.size() > 0 && history.get(0).has("team")) {
                            found = history.get(0).get("team").asText();
                        }
                        if (found != null && !found.isBlank()) teamName = found;
                    }

                    if (teamName != null && !teamName.isBlank()) {
                        team = teamRepository.findByName(teamName).orElse(null);
                        if (team == null) log.warn("DataSeeder: team '{}' referenced by driver '{}' not found", teamName, fullName);
                    }
                }
                driver.setTeam(team);

                // --- Date of Birth parsing ---
                String dobStr = safeText(
                        node.get("dob"),
                        safeText(
                                node.get("dateOfBirth"),
                                node.has("birth") && node.get("birth").has("date") ? node.get("birth").get("date").asText() : null
                        )
                );
                if (dobStr != null && !dobStr.isBlank()) {
                    try {
                        driver.setDob(parseDob(dobStr));
                    } catch (IllegalArgumentException ex) {
                        log.warn("DataSeeder: couldn't parse dob '{}' for driver '{}' - skipping dob", dobStr, fullName);
                    }
                }

                // --- Save or update driver ---
                Driver saved = driverRepository.save(driver);
                if (driver.getId() == null) {
                    log.info("DataSeeder: saved new driver '{}' (id={})", saved.getFullName(), saved.getId());
                } else {
                    log.info("DataSeeder: updated existing driver '{}' (id={})", saved.getFullName(), saved.getId());
                }
            }
        }
    }

    private void seedCircuits() throws Exception {
        ClassPathResource circuitsRes = new ClassPathResource("data/circuits.json");
        if (!circuitsRes.exists()) {
            log.warn("DataSeeder: circuits.json not found in classpath (src/main/resources/data/circuits.json). Skipping circuits seeding.");
            return;
        }
        try (InputStream is = circuitsRes.getInputStream()) {
            JsonNode root = objectMapper.readTree(is);
            if (!root.isArray()) {
                log.warn("DataSeeder: circuits.json root is not an array. Skipping.");
                return;
            }
            for (JsonNode node : root) {
                String name = safeText(node.get("name"));
                if (name == null || name.isBlank()) {
                    log.warn("DataSeeder: skipping circuit entry without name: {}", node);
                    continue;
                }
                // If a circuit with same name already exists, reuse it (idempotent)
                Optional<Circuit> existing = circuitRepository.findByName(name);
                Circuit saved;
                if (existing.isPresent()) {
                    saved = existing.get();
                    log.info("DataSeeder: circuit '{}' already exists (id={}), reusing", name, saved.getId());
                } else {
                    String country = null;
                    String location = null;
                    if (node.has("competition") && node.get("competition").has("location")) {
                        JsonNode loc = node.get("competition").get("location");
                        country = safeText(loc.get("country"));
                        location = safeText(loc.get("city"));
                    }
                    String imageUrl = safeText(node.get("image"));
                    String length = safeText(node.get("length"));
                    Integer turns = node.has("turns") ? safeInteger(node.get("turns")) : null;
                    Integer opened = safeInteger(node.get("opened"));
                    String lapRecord = null, lapRecordHolder = null, lapRecordYear = null;
                    if (node.has("lap_record")) {
                        JsonNode lr = node.get("lap_record");
                        lapRecord = safeText(lr.get("time"));
                        lapRecordHolder = safeText(lr.get("driver"));
                        lapRecordYear = safeText(lr.get("year"));
                    }
                    String description = safeText(node.get("description"));
                    Circuit c = Circuit.builder()
                        .name(name)
                        .country(country)
                        .location(location)
                        .imageUrl(imageUrl)
                        .length(length)
                        .turns(turns)
                        .opened(opened)
                        .lapRecord(lapRecord)
                        .lapRecordHolder(lapRecordHolder)
                        .lapRecordYear(lapRecordYear)
                        .description(description)
                        .build();
                    saved = circuitRepository.save(c);
                    log.info("DataSeeder: saved circuit {}", saved.getName());
                }
            }
        }
    }

    // Helper parsing methods
    private Long safeLong(JsonNode n) {
        if (n == null || n.isNull()) return null;
        try {
            if (n.isNumber()) return n.longValue();
            String s = n.asText();
            if (s == null || s.isBlank()) return null;
            return Long.parseLong(s);
        } catch (Exception ex) {
            return null;
        }
    }

    private Integer safeInteger(JsonNode n) {
        if (n == null || n.isNull()) return null;
        try {
            if (n.isNumber()) return n.intValue();
            String s = n.asText();
            if (s == null || s.isBlank()) return null;
            return Integer.parseInt(s);
        } catch (Exception ex) {
            return null;
        }
    }

    private String safeText(JsonNode n) {
        return safeText(n, null);
    }

    private String safeText(JsonNode n, String fallback) {
        if (n == null || n.isNull()) return fallback;
        String s = n.asText(null);
        return (s == null || s.isBlank()) ? fallback : s;
    }

    private LocalDate parseDob(String s) {
        String trimmed = s == null ? "" : s.trim();
        if (trimmed.isEmpty()) return null;
        List<DateTimeFormatter> formatters = Arrays.asList(
                DateTimeFormatter.ISO_LOCAL_DATE, // yyyy-MM-dd
                DateTimeFormatter.ofPattern("dd/MM/yyyy"),
                DateTimeFormatter.ofPattern("d/M/yyyy"),
                DateTimeFormatter.ofPattern("dd-MM-yyyy")
        );
        for (DateTimeFormatter fmt : formatters) {
            try {
                return LocalDate.parse(trimmed, fmt);
            } catch (DateTimeParseException ignored) {
            }
        }
        throw new IllegalArgumentException("Unsupported date format: " + s);
    }
}
