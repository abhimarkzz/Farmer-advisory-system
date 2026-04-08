package com.farmeradvisory.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "farmer_crops")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class FarmerCrop {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "farmer_id", nullable = false)
    private User farmer;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "crop_id", nullable = false)
    private Crop crop;

    @Column(nullable = false)
    private LocalDate sowingDate;

    private LocalDate expectedHarvestDate;

    @Column(nullable = false)
    private Double landAreaAcres;

    @Column(length = 100)
    private String district;

    @Column(length = 100)
    private String state;

    @Column(length = 50)
    private String soilType;            // LOAMY, SANDY, CLAY, SILT, BLACK, RED

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    @Builder.Default
    private CropStatus status = CropStatus.GROWING;

    @Column(length = 500)
    private String notes;

    @CreationTimestamp @Column(updatable = false)
    private LocalDateTime createdAt;

    public enum CropStatus {
        GROWING, HARVESTED, FAILED, ABANDONED
    }
}