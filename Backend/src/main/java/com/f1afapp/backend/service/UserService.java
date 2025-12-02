package com.f1afapp.backend.service;

import com.f1afapp.backend.dto.SignupRequest;
import com.f1afapp.backend.dto.UpdateUserRequest;
import com.f1afapp.backend.dto.UpdateProfileRequest;
import com.f1afapp.backend.model.Driver;
import com.f1afapp.backend.model.PasswordResetToken;
import com.f1afapp.backend.model.Role;
import com.f1afapp.backend.model.Team;
import com.f1afapp.backend.model.User;
import com.f1afapp.backend.repository.DriverRepository;
import com.f1afapp.backend.repository.PasswordResetTokenRepository;
import com.f1afapp.backend.repository.TeamRepository;
import com.f1afapp.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final DriverRepository driverRepository;
    private final TeamRepository teamRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final EmailService emailService;

    @Autowired
    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder, DriverRepository driverRepository, TeamRepository teamRepository, PasswordResetTokenRepository passwordResetTokenRepository, EmailService emailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.driverRepository = driverRepository;
        this.teamRepository = teamRepository;
        this.passwordResetTokenRepository = passwordResetTokenRepository;
        this.emailService = emailService;
    }

    @Transactional
    public User registerUser(SignupRequest req) {
        if (userRepository.existsByEmail(req.getEmail())) {
            throw new IllegalArgumentException("Email is already in use");
        }
        if (userRepository.existsByUsername(req.getUsername())) {
            throw new IllegalArgumentException("Username is already taken");
        }

        User.UserBuilder builder = User.builder()
                .username(req.getUsername())
                .email(req.getEmail())
                .passwordHash(passwordEncoder.encode(req.getPassword()))
                .role(Role.ROLE_USER)
                .avatarUrl(req.getAvatarUrl())
                .bio(req.getBio());

        if (req.getFavoriteDriverId() != null) {
            Driver driver = driverRepository.findById(req.getFavoriteDriverId()).orElseThrow(() -> new IllegalArgumentException("Driver not found"));
            builder.favoriteDriver(driver);
        }
        if (req.getFavoriteTeamId() != null) {
            Team team = teamRepository.findById(req.getFavoriteTeamId()).orElseThrow(() -> new IllegalArgumentException("Team not found"));
            builder.favoriteTeam(team);
        }

        User user = builder.build();
        return userRepository.save(user);
    }

    public User findByEmail(String email) {
        return userRepository.findByEmail(email).orElse(null);
    }

    // New CRUD methods

    public List<User> findAll() {
        return userRepository.findAll();
    }

    public Optional<User> findById(Long id) {
        return userRepository.findById(id);
    }

    @Transactional
    public User updateUser(Long id, UpdateUserRequest req) {
        User user = userRepository.findById(id).orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (req.getEmail() != null && !req.getEmail().equals(user.getEmail())) {
            if (userRepository.existsByEmail(req.getEmail())) {
                throw new IllegalArgumentException("Email is already in use");
            }
            user.setEmail(req.getEmail());
        }

        if (req.getUsername() != null && !req.getUsername().equals(user.getUsername())) {
            if (userRepository.existsByUsername(req.getUsername())) {
                throw new IllegalArgumentException("Username is already taken");
            }
            user.setUsername(req.getUsername());
        }

        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            user.setPasswordHash(passwordEncoder.encode(req.getPassword()));
        }

        if (req.getAvatarUrl() != null) user.setAvatarUrl(req.getAvatarUrl());
        if (req.getBio() != null) user.setBio(req.getBio());

        if (req.getFavoriteDriverId() != null) {
            Driver driver = driverRepository.findById(req.getFavoriteDriverId()).orElseThrow(() -> new IllegalArgumentException("Driver not found"));
            user.setFavoriteDriver(driver);
        }
        if (req.getFavoriteTeamId() != null) {
            Team team = teamRepository.findById(req.getFavoriteTeamId()).orElseThrow(() -> new IllegalArgumentException("Team not found"));
            user.setFavoriteTeam(team);
        }

        return userRepository.save(user);
    }

    @Transactional
    public void deleteById(Long id) {
        if (!userRepository.existsById(id)) {
            throw new IllegalArgumentException("User not found");
        }
        userRepository.deleteById(id);
    }

    @Transactional
    public User updateProfile(String email, UpdateProfileRequest req) {
        User user = userRepository.findByEmail(email).orElseThrow(() -> new IllegalArgumentException("User not found"));

        if (req.getAvatarUrl() != null) user.setAvatarUrl(req.getAvatarUrl());
        if (req.getBio() != null) user.setBio(req.getBio());
        if (req.getFavoriteDriverId() != null) {
            Driver driver = driverRepository.findById(req.getFavoriteDriverId()).orElseThrow(() -> new IllegalArgumentException("Driver not found"));
            user.setFavoriteDriver(driver);
        }
        if (req.getFavoriteTeamId() != null) {
            Team team = teamRepository.findById(req.getFavoriteTeamId()).orElseThrow(() -> new IllegalArgumentException("Team not found"));
            user.setFavoriteTeam(team);
        }

        return userRepository.save(user);
    }

    @Transactional
    public void createPasswordResetToken(String email) {
        // Intentionally do not reveal whether user exists to caller
        var userOpt = userRepository.findByEmail(email);
        if (userOpt.isEmpty()) {
            // no-op to avoid user enumeration
            return;
        }
        User user = userOpt.get();
        // remove any existing tokens for this user
        passwordResetTokenRepository.deleteByUser(user);

        String token = UUID.randomUUID().toString();
        PasswordResetToken prt = PasswordResetToken.builder()
                .token(token)
                .user(user)
                .expiryDate(Instant.now().plusSeconds(3600)) // 1 hour expiry
                .build();
        passwordResetTokenRepository.save(prt);

        // send email (may throw runtime exceptions if mail not configured)
        emailService.sendPasswordResetEmail(user, token);
    }

    @Transactional
    public void resetPassword(String token, String newPassword) {
        PasswordResetToken prt = passwordResetTokenRepository.findByToken(token).orElseThrow(() -> new IllegalArgumentException("Invalid token"));
        if (prt.getExpiryDate().isBefore(Instant.now())) {
            passwordResetTokenRepository.delete(prt);
            throw new IllegalArgumentException("Token expired");
        }
        User user = prt.getUser();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        passwordResetTokenRepository.delete(prt);
    }
}
