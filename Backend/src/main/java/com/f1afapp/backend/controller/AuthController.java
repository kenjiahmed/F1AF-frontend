package com.f1afapp.backend.controller;

import com.f1afapp.backend.dto.AuthResponse;
import com.f1afapp.backend.dto.LoginRequest;
import com.f1afapp.backend.dto.SignupRequest;
import com.f1afapp.backend.dto.UserDTO;
import com.f1afapp.backend.dto.DriverDTO;
import com.f1afapp.backend.dto.TeamDTO;
import com.f1afapp.backend.dto.PasswordResetRequest;
import com.f1afapp.backend.dto.PasswordResetConfirm;
import com.f1afapp.backend.model.User;
import com.f1afapp.backend.security.JwtUtil;
import com.f1afapp.backend.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authenticationManager;
    private final UserService userService;
    private final JwtUtil jwtUtil;

    @Autowired
    public AuthController(AuthenticationManager authenticationManager, UserService userService, JwtUtil jwtUtil) {
        this.authenticationManager = authenticationManager;
        this.userService = userService;
        this.jwtUtil = jwtUtil;
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody SignupRequest req) {
        try {
            User created = userService.registerUser(req);
            UserDTO dto = mapToDto(created);
            return ResponseEntity.ok(dto);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.getEmail(), req.getPassword())
        );
        SecurityContextHolder.getContext().setAuthentication(authentication);
        String token = jwtUtil.generateToken(req.getEmail());
        User user = userService.findByEmail(req.getEmail());
        long expiresAt = System.currentTimeMillis() + jwtUtil.getExpirationMs();
        AuthResponse response = new AuthResponse(token, "Bearer", user.getUsername(), user.getRole().name(), expiresAt);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/password-reset/request")
    public ResponseEntity<?> requestPasswordReset(@Valid @RequestBody PasswordResetRequest req) {
        // Always return 200 to avoid revealing whether email exists
        try {
            userService.createPasswordResetToken(req.getEmail());
        } catch (Exception ex) {
            // log exception in real app - don't reveal to user
            // For now, we swallow to keep API simple
        }
        return ResponseEntity.ok("If an account with that email exists, a reset email has been sent.");
    }

    @PostMapping("/password-reset/confirm")
    public ResponseEntity<?> confirmPasswordReset(@Valid @RequestBody PasswordResetConfirm req) {
        try {
            userService.resetPassword(req.getToken(), req.getNewPassword());
            return ResponseEntity.ok("Password has been reset");
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    private UserDTO mapToDto(User user) {
        DriverDTO driverDto = null;
        TeamDTO teamDto = null;
        if (user.getFavoriteDriver() != null) {
            var d = user.getFavoriteDriver();
            driverDto = new DriverDTO(d.getId(), d.getFullName(), d.getNumber(), d.getTeam() != null ? d.getTeam().getId() : null, d.getTeam() != null ? d.getTeam().getName() : null, d.getCountry(), d.getDob() != null ? d.getDob().toString() : null, d.getPhotoUrl(), d.getCareerStats());
        }
        if (user.getFavoriteTeam() != null) {
            var t = user.getFavoriteTeam();
            teamDto = new TeamDTO(t.getId(), t.getName(), t.getLogoUrl());
        }
        return new UserDTO(user.getId(), user.getUsername(), user.getEmail(), user.getAvatarUrl(), user.getBio(), driverDto, teamDto, user.getRole(), user.getCreatedAt());
    }
}
