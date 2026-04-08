package com.farmeradvisory.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "crops")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Crop {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(length = 100)
    private String localName;           // e.g. regional language name

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Season season;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private CropType cropType;

    @Column(length = 500)
    private String description;

    // Growing conditions
    @Column(nullable = false)
    private Double minTemperature;      // °C

    @Column(nullable = false)
    private Double maxTemperature;      // °C

    @Column(nullable = false)
    private Double minRainfall;         // mm/season

    @Column(nullable = false)
    private Double maxRainfall;

    @Column(nullable = false, length = 50)
    private String suitableSoilTypes;   // comma-separated, e.g. "LOAMY,SANDY"

    @Column(nullable = false)
    private Integer durationDays;       // typical crop cycle

    @Column(length = 200)
    private String statesGrown;         // comma-separated Indian states

    @Column(nullable = false)
    @Builder.Default
    private Boolean active = true;

    @CreationTimestamp @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    // ─── Enums ───────────────────────────────────────────────────────────────

    public enum Season {
        KHARIF,     // June–November (monsoon)
        RABI,       // November–April (winter)
        ZAID,       // March–June (summer)
        PERENNIAL   // year-round
    }

    public enum CropType {
        CEREAL, PULSE, OILSEED, VEGETABLE, FRUIT, SPICE, CASH_CROP, FODDER
    }
}