package com.farmeradvisory.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "advisories")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Advisory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "expert_id")
    private User expert;                     // null = system-generated

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "crop_id")
    private Crop crop;                       // null = general advisory

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private AdvisoryType advisoryType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private Severity severity = Severity.LOW;

    @Column(length = 100)
    private String targetRegion;             // state or district

    @Column(length = 30)
    private String targetSeason;

    @Column(length = 50)
    private String targetSoilType;

    @Column(nullable = false)
    @Builder.Default
    private Boolean published = true;

    @CreationTimestamp @Column(updatable = false)
    private LocalDateTime createdAt;

    // ─── Enums ───────────────────────────────────────────────────────────────

    public enum AdvisoryType {
        PEST_DISEASE,
        WEATHER_ALERT,
        SOWING_RECOMMENDATION,
        IRRIGATION,
        FERTILIZER,
        HARVEST,
        MARKET,
        GENERAL
    }

    public enum Severity {
        LOW, MEDIUM, HIGH, CRITICAL
    }
}