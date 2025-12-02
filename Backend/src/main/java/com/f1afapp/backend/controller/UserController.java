package com.f1afapp.backend.controller;

import com.f1afapp.backend.dto.SignupRequest;
import com.f1afapp.backend.dto.UpdateUserRequest;
import com.f1afapp.backend.dto.UpdateProfileRequest;
import com.f1afapp.backend.dto.UserDTO;
import com.f1afapp.backend.dto.DriverDTO;
import com.f1afapp.backend.dto.TeamDTO;
import com.f1afapp.backend.model.Driver;
import com.f1afapp.backend.model.Team;
import com.f1afapp.backend.model.User;
import com.f1afapp.backend.security.CustomUserDetails;
import com.f1afapp.backend.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getMe() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof CustomUserDetails)) {
            return ResponseEntity.status(401).body("Unauthorized");
        }
        CustomUserDetails principal = (CustomUserDetails) auth.getPrincipal();
        String email = principal.getEmail();
        User user = userService.findByEmail(email);
        if (user == null) return ResponseEntity.status(404).body("User not found");
        UserDTO dto = toDto(user);
        return ResponseEntity.ok(dto);
    }

    @GetMapping("/hello")
    public ResponseEntity<String> hello() {
        return ResponseEntity.ok("hello");
    }

    @PutMapping("/me")
    public ResponseEntity<?> updateMyProfile(@RequestBody UpdateProfileRequest req) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof CustomUserDetails)) {
            return ResponseEntity.status(401).body("Unauthorized");
        }
        CustomUserDetails principal = (CustomUserDetails) auth.getPrincipal();
        String email = principal.getEmail();
        try {
            User updated = userService.updateProfile(email, req);
            return ResponseEntity.ok(toDto(updated));
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    // List all users
    @GetMapping
    public ResponseEntity<List<UserDTO>> listUsers() {
        List<UserDTO> users = userService.findAll().stream().map(this::toDto).collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    // Get user by id
    @GetMapping("/{id}")
    public ResponseEntity<UserDTO> getUserById(@PathVariable Long id) {
        return userService.findById(id)
                .map(user -> ResponseEntity.ok(toDto(user)))
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    // Create new user (signup-like)
    @PostMapping
    public ResponseEntity<UserDTO> createUser(@RequestBody @Valid SignupRequest req) {
        User created = userService.registerUser(req);
        URI location = URI.create(String.format("/api/users/%d", created.getId()));
        return ResponseEntity.created(location).body(toDto(created));
    }

    // Update existing user
    @PutMapping("/{id}")
    public ResponseEntity<UserDTO> updateUser(@PathVariable Long id, @RequestBody @Valid UpdateUserRequest req) {
        try {
            User updated = userService.updateUser(id, req);
            return ResponseEntity.ok(toDto(updated));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        }
    }

    // Delete user
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        try {
            userService.deleteById(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // Helper mapping
    private UserDTO toDto(User user) {
        DriverDTO driverDto = null;
        TeamDTO teamDto = null;
        Driver d = user.getFavoriteDriver();
        Team t = user.getFavoriteTeam();
        if (d != null) {
            driverDto = new DriverDTO(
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
        if (t != null) {
            teamDto = new TeamDTO(t.getId(), t.getName(),  t.getLogoUrl());
        }

        return new UserDTO(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getAvatarUrl(),
                user.getBio(),
                driverDto,
                teamDto,
                user.getRole(),
                user.getCreatedAt()
        );
    }
}
