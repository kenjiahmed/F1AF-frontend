package com.f1afapp.backend.controller;

import com.f1afapp.backend.dto.TeamDTO;
import com.f1afapp.backend.model.Team;
import com.f1afapp.backend.repository.TeamRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/teams")
public class TeamController {

    private final TeamRepository teamRepository;

    public TeamController(TeamRepository teamRepository) {
        this.teamRepository = teamRepository;
    }

    @GetMapping
    public ResponseEntity<List<TeamDTO>> list() {
        List<TeamDTO> list = teamRepository.findAll().stream().map(this::toDto).collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TeamDTO> get(@PathVariable Long id) {
        return teamRepository.findById(id).map(team -> ResponseEntity.ok(toDto(team)))
                .orElseGet(() -> ResponseEntity.<TeamDTO>notFound().build());
    }

    @PostMapping
    public ResponseEntity<TeamDTO> create(@RequestBody TeamDTO req) {
        Team t = new Team();
        t.setName(req.getName());

        t.setLogoUrl(req.getLogoUrl());

        Team saved = teamRepository.save(t);
        URI loc = URI.create(String.format("/api/teams/%d", saved.getId()));
        return ResponseEntity.created(loc).body(toDto(saved));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TeamDTO> update(@PathVariable Long id, @RequestBody TeamDTO req) {
        return teamRepository.findById(id).map(team -> {
            team.setName(req.getName());

            team.setLogoUrl(req.getLogoUrl());

            Team saved = teamRepository.save(team);
            return ResponseEntity.ok(toDto(saved));
        }).orElseGet(() -> ResponseEntity.<TeamDTO>notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!teamRepository.existsById(id)) return ResponseEntity.notFound().build();
        teamRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/search")
    public List<Team> searchTeams(@RequestParam String name) {
        return teamRepository.findAll().stream()
            .filter(t -> t.getName() != null && t.getName().toLowerCase().contains(name.toLowerCase()))
            .toList();
    }

    private TeamDTO toDto(Team t) {
        return new TeamDTO(t.getId(), t.getName(), t.getLogoUrl());
    }
}
