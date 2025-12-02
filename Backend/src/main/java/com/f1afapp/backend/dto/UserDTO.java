package com.f1afapp.backend.dto;

import com.f1afapp.backend.model.Role;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.Instant;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserDTO {
    private Long id;
    private String username;
    private String email;
    private String avatarUrl;
    private String bio;
    private DriverDTO favoriteDriver;
    private TeamDTO favoriteTeam;
    private Role role;
    private Instant createdAt;
}
