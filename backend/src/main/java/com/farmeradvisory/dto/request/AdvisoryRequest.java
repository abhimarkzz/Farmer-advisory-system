package com.farmeradvisory.dto.request;

import com.farmeradvisory.entity.Advisory;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class AdvisoryRequest {

    @NotBlank(message = "Title is required")
    @Size(max = 200)
    private String title;

    @NotBlank(message = "Content is required")
    private String content;

    @NotNull(message = "Advisory type is required")
    private Advisory.AdvisoryType advisoryType;

    private Advisory.Severity severity = Advisory.Severity.LOW;

    private Long cropId;            // optional — null means advisory applies to all crops

    private String targetRegion;    // state or district name

    private String targetSeason;    // KHARIF | RABI | ZAID | null = all seasons

    private String targetSoilType;  // LOAMY | SANDY | CLAY | null = all soils

    private Boolean published = true;
}