package com.f1afapp.backend.dto;

import lombok.Data;

@Data
public class UpdateProfileRequest {
    // For dev/testing only: if no authentication is present, this email will be used to identify the user to update.
    // Remove this field in production to avoid security issues.
    private String email;

    private String avatarUrl;
    private String bio;
    private Long favoriteDriverId;
    private Long favoriteTeamId;
}
