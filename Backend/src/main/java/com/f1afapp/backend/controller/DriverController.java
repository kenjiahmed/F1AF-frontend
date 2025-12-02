package com.f1afapp.backend.controller;

import com.f1afapp.backend.dto.DriverDTO;
import com.f1afapp.backend.model.Driver;
import com.f1afapp.backend.model.Team;
import com.f1afapp.backend.repository.DriverRepository;
import com.f1afapp.backend.repository.TeamRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/drivers")
public class DriverController {

    private final DriverRepository driverRepository;
    private final TeamRepository teamRepository;

    public DriverController(DriverRepository driverRepository, TeamRepository teamRepository) {
        this.driverRepository = driverRepository;
        this.teamRepository = teamRepository;
    }

    @GetMapping
    public ResponseEntity<List<DriverDTO>> list() {
        List<DriverDTO> list = driverRepository.findAll().stream().map(this::toDto).collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    public ResponseEntity<DriverDTO> get(@PathVariable Long id) {
        return driverRepository.findById(id).map(driver -> ResponseEntity.ok(toDto(driver))).orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody DriverDTO req) {
        Driver d = new Driver();
        d.setFullName(req.getFullName());
        d.setNumber(req.getNumber());
        if (req.getTeamId() != null) {
            Optional<Team> optT = teamRepository.findById(req.getTeamId());
            if (optT.isEmpty()) {
                return ResponseEntity.badRequest().body("Team not found");
            }
            d.setTeam(optT.get());
        }
        d.setCountry(req.getCountry());
        if (req.getDob() != null && !req.getDob().trim().isEmpty()) {
            try {
                d.setDob(parseDob(req.getDob()));
            } catch (IllegalArgumentException ex) {
                return ResponseEntity.badRequest().body("Invalid dob format. Supported formats: yyyy-MM-dd, dd/MM/yyyy, dd-MM-yyyy (e.g. 2002-06-20 or 20/06/2002)");
            }
        }
        d.setPhotoUrl(req.getPhotoUrl());
        d.setCareerStats(req.getCareerStats());
        Driver saved = driverRepository.save(d);
        URI loc = URI.create(String.format("/api/drivers/%d", saved.getId()));
        return ResponseEntity.created(loc).body(toDto(saved));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody DriverDTO req) {
        Optional<Driver> maybe = driverRepository.findById(id);
        if (maybe.isEmpty()) return ResponseEntity.notFound().build();
        Driver driver = maybe.get();

        driver.setFullName(req.getFullName());
        driver.setNumber(req.getNumber());
        if (req.getTeamId() != null) {
            Optional<Team> optT = teamRepository.findById(req.getTeamId());
            if (optT.isEmpty()) {
                return ResponseEntity.badRequest().body("Team not found");
            }
            driver.setTeam(optT.get());
        } else {
            driver.setTeam(null);
        }
        driver.setCountry(req.getCountry());
        if (req.getDob() != null && !req.getDob().trim().isEmpty()) {
            try {
                driver.setDob(parseDob(req.getDob()));
            } catch (IllegalArgumentException ex) {
                return ResponseEntity.badRequest().body("Invalid dob format. Supported formats: yyyy-MM-dd, dd/MM/yyyy, dd-MM-yyyy (e.g. 2002-06-20 or 20/06/2002)");
            }
        } else {
            driver.setDob(null);
        }
        driver.setPhotoUrl(req.getPhotoUrl());
        driver.setCareerStats(req.getCareerStats());
        Driver saved = driverRepository.save(driver);
        return ResponseEntity.ok(toDto(saved));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!driverRepository.existsById(id)) return ResponseEntity.notFound().build();
        driverRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    // Search drivers by name (partial, case-insensitive)
    @GetMapping("/search")
    public ResponseEntity<List<DriverDTO>> searchByName(@RequestParam String name) {
        List<DriverDTO> list = driverRepository.findByFullNameContainingIgnoreCase(name)
                .stream().map(this::toDto).collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    // Search drivers by initials (e.g., 'LH' for Lewis Hamilton)
    @GetMapping("/initials")
    public ResponseEntity<List<DriverDTO>> searchByInitials(@RequestParam String initials) {
        List<DriverDTO> list = driverRepository.findByInitials(initials.toUpperCase())
                .stream().map(this::toDto).collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    private DriverDTO toDto(Driver d) {
        return new DriverDTO(
                d.getId(),
                d.getFullName(),
                d.getNumber(),
                d.getTeam() != null ? d.getTeam().getId() : null,
                d.getTeam() != null ? d.getTeam().getName() : null,
                d.getCountry(),
                d.getDob() != null ? d.getDob().toString() : null,
                d.getPhotoUrl(),
                d.getCareerStats()
        );
    }

    // Try multiple common date formats and return LocalDate or throw IllegalArgumentException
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
