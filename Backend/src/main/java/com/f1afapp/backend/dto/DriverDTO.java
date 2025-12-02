package com.f1afapp.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DriverDTO {
    private Long id;
    private String fullName;
    private Integer number;
    private Long teamId;
    private String teamName;
    private String country;
    private String dob; // ISO date
    private String photoUrl;
    private String careerStats; // JSON text
}

