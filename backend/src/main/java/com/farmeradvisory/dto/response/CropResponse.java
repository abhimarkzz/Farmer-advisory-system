package com.farmeradvisory.dto.response;

import com.farmeradvisory.entity.Crop;
import com.farmeradvisory.entity.FarmerCrop;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

// ─── Crop catalogue response ─────────────────────────────────────────────────

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class CropResponse {
    private Long id;
    private String name;
    private String localName;
    private Crop.Season season;
    private Crop.CropType cropType;
    private String description;
    private Double minTemperature;
    private Double maxTemperature;
    private Double minRainfall;
    private Double maxRainfall;
    private String suitableSoilTypes;
    private Integer durationDays;
    private String statesGrown;
    private Boolean active;

    public static CropResponse from(Crop c) {
        return CropResponse.builder()
                .id(c.getId()).name(c.getName()).localName(c.getLocalName())
                .season(c.getSeason()).cropType(c.getCropType())
                .description(c.getDescription())
                .minTemperature(c.getMinTemperature()).maxTemperature(c.getMaxTemperature())
                .minRainfall(c.getMinRainfall()).maxRainfall(c.getMaxRainfall())
                .suitableSoilTypes(c.getSuitableSoilTypes())
                .durationDays(c.getDurationDays()).statesGrown(c.getStatesGrown())
                .active(c.getActive())
                .build();
    }
}