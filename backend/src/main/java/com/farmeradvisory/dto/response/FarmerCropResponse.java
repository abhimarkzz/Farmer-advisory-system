package com.farmeradvisory.dto.response;

import com.farmeradvisory.entity.FarmerCrop;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class FarmerCropResponse {
    private Long id;
    private Long cropId;
    private String cropName;
    private String season;
    private LocalDate sowingDate;
    private LocalDate expectedHarvestDate;
    private Double landAreaAcres;
    private String district;
    private String state;
    private String soilType;
    private FarmerCrop.CropStatus status;
    private String notes;
    private LocalDateTime createdAt;

    public static FarmerCropResponse from(FarmerCrop fc) {
        return FarmerCropResponse.builder()
                .id(fc.getId())
                .cropId(fc.getCrop().getId())
                .cropName(fc.getCrop().getName())
                .season(fc.getCrop().getSeason().name())
                .sowingDate(fc.getSowingDate())
                .expectedHarvestDate(fc.getExpectedHarvestDate())
                .landAreaAcres(fc.getLandAreaAcres())
                .district(fc.getDistrict())
                .state(fc.getState())
                .soilType(fc.getSoilType())
                .status(fc.getStatus())
                .notes(fc.getNotes())
                .createdAt(fc.getCreatedAt())
                .build();
    }
}