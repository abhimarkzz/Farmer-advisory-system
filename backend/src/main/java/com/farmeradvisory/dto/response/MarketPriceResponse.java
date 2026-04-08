package com.farmeradvisory.dto.response;

import com.farmeradvisory.entity.MarketPrice;
import lombok.*;

import java.time.LocalDate;

@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class MarketPriceResponse {

    private Long id;
    private Long cropId;
    private String cropName;
    private String marketName;
    private String district;
    private String state;
    private Double minPricePerQuintal;
    private Double maxPricePerQuintal;
    private Double modalPricePerQuintal;
    private LocalDate priceDate;
    private String unit;
    private MarketPrice.PriceTrend trend;
    private String dataSource;

    public static MarketPriceResponse from(MarketPrice mp) {
        return MarketPriceResponse.builder()
                .id(mp.getId())
                .cropId(mp.getCrop().getId())
                .cropName(mp.getCrop().getName())
                .marketName(mp.getMarketName())
                .district(mp.getDistrict())
                .state(mp.getState())
                .minPricePerQuintal(mp.getMinPricePerQuintal())
                .maxPricePerQuintal(mp.getMaxPricePerQuintal())
                .modalPricePerQuintal(mp.getModalPricePerQuintal())
                .priceDate(mp.getPriceDate())
                .unit(mp.getUnit() != null ? mp.getUnit() : "QUINTAL")
                .trend(mp.getTrend())
                .dataSource(mp.getDataSource())
                .build();
    }
}