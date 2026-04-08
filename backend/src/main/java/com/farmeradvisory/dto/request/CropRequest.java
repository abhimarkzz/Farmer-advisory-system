package com.farmeradvisory.dto.request;

import com.farmeradvisory.entity.Crop;
import jakarta.validation.constraints.*;
import lombok.Data;

@Data
public class CropRequest {

    @NotBlank(message = "Crop name is required")
    @Size(max = 100)
    private String name;

    @Size(max = 100)
    private String localName;

    @NotNull(message = "Season is required")
    private Crop.Season season;

    @NotNull(message = "Crop type is required")
    private Crop.CropType cropType;

    @Size(max = 500)
    private String description;

    @NotNull @DecimalMin("-10.0") @DecimalMax("60.0")
    private Double minTemperature;

    @NotNull @DecimalMin("-10.0") @DecimalMax("60.0")
    private Double maxTemperature;

    @NotNull @DecimalMin("0.0")
    private Double minRainfall;

    @NotNull @DecimalMin("0.0")
    private Double maxRainfall;

    @NotBlank(message = "Suitable soil types are required")
    private String suitableSoilTypes;

    @NotNull @Min(1) @Max(730)
    private Integer durationDays;

    private String statesGrown;
}