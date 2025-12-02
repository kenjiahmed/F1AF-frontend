package com.f1afapp.backend.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Circuit {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    private String country;
    private String location;
    private String imageUrl;
    private String length;
    private Integer turns;
    private Integer opened;
    private String lapRecord;
    private String lapRecordHolder;
    private String lapRecordYear;
    private String description;
}

