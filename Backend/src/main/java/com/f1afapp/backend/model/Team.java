package com.f1afapp.backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "teams")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Team {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;


    // API provides `logo` as the JSON key; preserve previous logoUrl field but map to `logo` column


    @Column(name = "logo_url")
    private String logoUrl;


    // new fields requested in the specification

    @Column(name = "base")
    private String base;

    @Column(name = "first_team_entry")
    private Integer firstTeamEntry;

    @Column(name = "world_championships")
    private Integer worldChampionships;



    @Column(name = "pole_positions")
    private Integer polePositions;


    private String president;

    private String director;

    @Column(name = "technical_manager")
    private String technicalManager;

    private String chassis;

    private String engine;

    private String tyres;



    // When both `logo` and `logoUrl` are present in data sources we store both columns; keep values in sync in DataSeeder.
}
