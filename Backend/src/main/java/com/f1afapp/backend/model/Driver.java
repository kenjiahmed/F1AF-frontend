package com.f1afapp.backend.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "drivers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Driver {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fullName;

    private Integer number;

    @ManyToOne
    @JoinColumn(name = "team_id")
    private Team team;

    private String country;

    private LocalDate dob;

    private String photoUrl;

    // store arbitrary career stats as JSON text for now
    @Column(columnDefinition = "TEXT")
    private String careerStats;
}

