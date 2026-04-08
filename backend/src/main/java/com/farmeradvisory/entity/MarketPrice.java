package com.farmeradvisory.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "market_prices",
       indexes = {
           @Index(name = "idx_mp_crop_market", columnList = "crop_id, market_name"),
           @Index(name = "idx_mp_date",        columnList = "price_date")
       })
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class MarketPrice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "crop_id", nullable = false)
    private Crop crop;

    @Column(nullable = false, length = 100)
    private String marketName;          // e.g. "Azadpur Mandi, Delhi"

    @Column(nullable = false, length = 100)
    private String district;

    @Column(nullable = false, length = 100)
    private String state;

    @Column(nullable = false)
    private Double minPricePerQuintal;

    @Column(nullable = false)
    private Double maxPricePerQuintal;

    @Column(nullable = false)
    private Double modalPricePerQuintal;    // most common transaction price

    @Column(nullable = false)
    private LocalDate priceDate;

    @Column(length = 20)
    private String unit;                    // default: QUINTAL

    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    @Builder.Default
    private PriceTrend trend = PriceTrend.STABLE;

    @Column(length = 50)
    private String dataSource;             // "MANUAL" | "AGMARKNET" | "MOCK"

    @CreationTimestamp @Column(updatable = false)
    private LocalDateTime createdAt;

    public enum PriceTrend { RISING, FALLING, STABLE }
}