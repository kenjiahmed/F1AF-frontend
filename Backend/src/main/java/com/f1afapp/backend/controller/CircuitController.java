package com.f1afapp.backend.controller;

import com.f1afapp.backend.model.Circuit;
import com.f1afapp.backend.repository.CircuitRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/circuits")
public class CircuitController {
    private final CircuitRepository circuitRepository;

    public CircuitController(CircuitRepository circuitRepository) {
        this.circuitRepository = circuitRepository;
    }

    @GetMapping
    public List<Circuit> getAllCircuits() {
        return circuitRepository.findAll();
    }

    @GetMapping("/{id}")
    public Optional<Circuit> getCircuitById(@PathVariable Long id) {
        return circuitRepository.findById(id);
    }

    @GetMapping("/search")
    public List<Circuit> searchCircuits(@RequestParam String name) {
        return circuitRepository.findAll().stream()
            .filter(c -> c.getName() != null && c.getName().toLowerCase().contains(name.toLowerCase()))
            .toList();
    }


}
