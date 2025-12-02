package com.f1afapp.backend.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StreamUtils;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:3000", allowCredentials = "false")
public class MockDataController {

    private final ObjectMapper mapper = new ObjectMapper();

    @GetMapping("/races")
    public ResponseEntity<JsonNode> getRaces() throws IOException {
        // No races.json available — return circuits as placeholder
        return readJsonFromClasspath("data/circuits.json");
    }

    @GetMapping("/circuits")
    public ResponseEntity<JsonNode> getCircuits() throws IOException {
        return readJsonFromClasspath("data/circuits.json");
    }

    @GetMapping("/drivers")
    public ResponseEntity<JsonNode> getDrivers() throws IOException {
        return readJsonFromClasspath("data/drivers.json");
    }

    @GetMapping("/teams")
    public ResponseEntity<JsonNode> getTeams() throws IOException {
        return readJsonFromClasspath("data/teams.json");
    }

    @GetMapping("/driverspic/{filename:.+}")
    public ResponseEntity<byte[]> getDriverImage(@PathVariable String filename) throws IOException {
        // Load from classpath: driverspic/<filename>
        Resource res = new ClassPathResource("driverspic/" + filename);
        if (!res.exists()) return ResponseEntity.notFound().build();
        try (InputStream is = res.getInputStream()) {
            byte[] bytes = StreamUtils.copyToByteArray(is);
            HttpHeaders headers = new HttpHeaders();
            // Try to detect simple image types
            if (filename.toLowerCase().endsWith(".png")) headers.setContentType(MediaType.IMAGE_PNG);
            else if (filename.toLowerCase().endsWith(".jpg") || filename.toLowerCase().endsWith(".jpeg")) headers.setContentType(MediaType.IMAGE_JPEG);
            else if (filename.toLowerCase().endsWith(".avif")) headers.setContentType(MediaType.valueOf("image/avif"));
            else headers.setContentType(MediaType.APPLICATION_OCTET_STREAM);
            return new ResponseEntity<>(bytes, headers, HttpStatus.OK);
        }
    }

    private ResponseEntity<JsonNode> readJsonFromClasspath(String path) throws IOException {
        Resource res = new ClassPathResource(path);
        if (!res.exists()) return ResponseEntity.notFound().build();
        try (InputStream is = res.getInputStream()) {
            String json = StreamUtils.copyToString(is, StandardCharsets.UTF_8);
            JsonNode node = mapper.readTree(json);
            return ResponseEntity.ok(node);
        }
    }
}
