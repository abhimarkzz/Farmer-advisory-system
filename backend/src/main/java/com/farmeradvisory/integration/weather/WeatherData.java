package com.farmeradvisory.integration.weather;

import lombok.*;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class WeatherData {
    private String location;
    private String district;
    private String state;
    private Double temperatureCelsius;
    private Double feelsLikeCelsius;
    private Integer humidityPercent;
    private Double rainfallMm;               // last 24h
    private Double windSpeedKmh;
    private String weatherCondition;         // e.g. SUNNY, RAINY, CLOUDY
    private String season;                   // derived from month
    private String forecastSummary;          // 3-day plain-text summary
    private String dataSource;               // "MOCK" | "OPENWEATHER"
}