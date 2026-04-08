package com.farmeradvisory.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.time.LocalDate;

@Data
public class MarketPriceRequest {

    @NotNull(message = "Crop ID is required")
    private Long cropId;

    @NotBlank(message = "Market name is required")
    @Size(max = 100)
    private String marketName;

    @NotBlank
    private String district;

    @NotBlank
    private String state;

    @NotNull @DecimalMin("0.0")
    private Double minPricePerQuintal;

    @NotNull @DecimalMin("0.0")
    private Double maxPricePerQuintal;

    @NotNull @DecimalMin("0.0")
    private Double modalPricePerQuintal;

    private LocalDate priceDate;    // defaults to today in service if null

    private String unit = "QUINTAL";
}