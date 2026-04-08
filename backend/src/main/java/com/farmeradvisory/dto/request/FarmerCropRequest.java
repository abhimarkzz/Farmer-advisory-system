package com.farmeradvisory.dto.request;

import com.farmeradvisory.entity.FarmerCrop;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;

@Data
public class FarmerCropRequest {

    @NotNull(message = "Crop ID is required")
    private Long cropId;

    @NotNull(message = "Sowing date is required")
    private LocalDate sowingDate;

    private LocalDate expectedHarvestDate;

    @NotNull @DecimalMin("0.01")
    private Double landAreaAcres;

    @NotBlank(message = "District is required")
    private String district;

    @NotBlank(message = "State is required")
    private String state;

    private String soilType;

    private FarmerCrop.CropStatus status;

    @Size(max = 500)
    private String notes;
}