package com.f1afapp.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateUserRequest {
    @Size(min = 3, max = 50)
    private String username;

    @Email
    @Size(max = 100)
    private String email;

    // Optional - if present, will update the password
    @Size(min = 6, max = 100)
    private String password;

    private String avatarUrl;
    private String bio;
    private Long favoriteDriverId;
    private Long favoriteTeamId;
}
