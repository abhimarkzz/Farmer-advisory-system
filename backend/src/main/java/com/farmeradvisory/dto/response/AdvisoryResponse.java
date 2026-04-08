package com.farmeradvisory.dto.response;

import com.farmeradvisory.entity.Advisory;
import lombok.*;

import java.time.LocalDateTime;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class AdvisoryResponse {

    private Long id;
    private String title;
    private String content;
    private Advisory.AdvisoryType advisoryType;
    private Advisory.Severity severity;
    private Long cropId;
    private String cropName;
    private String expertName;      // null if system-generated
    private String targetRegion;
    private String targetSeason;
    private String targetSoilType;
    private Boolean published;
    private LocalDateTime createdAt;

    public static AdvisoryResponse from(Advisory a) {
        return AdvisoryResponse.builder()
                .id(a.getId())
                .title(a.getTitle())
                .content(a.getContent())
                .advisoryType(a.getAdvisoryType())
                .severity(a.getSeverity())
                .cropId(a.getCrop() != null ? a.getCrop().getId() : null)
                .cropName(a.getCrop() != null ? a.getCrop().getName() : null)
                .expertName(a.getExpert() != null ? a.getExpert().getFullName() : "System")
                .targetRegion(a.getTargetRegion())
                .targetSeason(a.getTargetSeason())
                .targetSoilType(a.getTargetSoilType())
                .published(a.getPublished())
                .createdAt(a.getCreatedAt())
                .build();
    }
}