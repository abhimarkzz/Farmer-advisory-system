package com.farmeradvisory.integration.weather;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Map;

/**
 * Active when app.weather.provider=openweather.
 * Requires app.weather.api-key to be set in application.properties.
 *
 * OpenWeatherMap free-tier endpoint:
 *   https://api.openweathermap.org/data/2.5/weather
 */
@Component
@ConditionalOnProperty(name = "app.weather.provider", havingValue = "openweather")
@Slf4j
public class OpenWeatherClient implements WeatherClient {

    private static final String BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

    @Value("${app.weather.api-key}")
    private String apiKey;

    private final RestTemplate restTemplate = new RestTemplate();

    @Override
    public WeatherData getWeatherByDistrict(String district, String state) {
        String query = district + "," + state + ",IN";
        String url = UriComponentsBuilder.fromHttpUrl(BASE_URL)
                .queryParam("q", query)
                .queryParam("appid", apiKey)
                .queryParam("units", "metric")
                .toUriString();

        return fetchAndMap(url, district, state);
    }

    @Override
    public WeatherData getWeatherByCoordinates(double lat, double lon) {
        String url = UriComponentsBuilder.fromHttpUrl(BASE_URL)
                .queryParam("lat", lat)
                .queryParam("lon", lon)
                .queryParam("appid", apiKey)
                .queryParam("units", "metric")
                .toUriString();

        return fetchAndMap(url, "lat=" + lat, "lon=" + lon);
    }

    // ─── Private ──────────────────────────────────────────────────────────────

    @SuppressWarnings("unchecked")
    private WeatherData fetchAndMap(String url, String district, String state) {
        try {
            Map<String, Object> resp = restTemplate.getForObject(url, Map.class);
            if (resp == null) throw new RuntimeException("Empty response from OpenWeatherMap");

            Map<String, Object> main    = (Map<String, Object>) resp.get("main");
            Map<String, Object> wind    = (Map<String, Object>) resp.get("wind");
            Map<String, Object> rain    = (Map<String, Object>) resp.getOrDefault("rain", Map.of());
            var weatherArr              = (java.util.List<Map<String, Object>>) resp.get("weather");

            double temp       = toDouble(main.get("temp"));
            double feelsLike  = toDouble(main.get("feels_like"));
            int    humidity   = ((Number) main.get("humidity")).intValue();
            double windSpeed  = wind != null ? toDouble(wind.get("speed")) * 3.6 : 0; // m/s → km/h
            double rainfall   = rain != null ? toDouble(rain.getOrDefault("1h", 0.0)) : 0;
            String condition  = weatherArr != null && !weatherArr.isEmpty()
                    ? weatherArr.get(0).get("main").toString().toUpperCase()
                    : "UNKNOWN";

            return WeatherData.builder()
                    .location(resp.get("name").toString())
                    .district(district).state(state)
                    .temperatureCelsius(temp).feelsLikeCelsius(feelsLike)
                    .humidityPercent(humidity)
                    .rainfallMm(rainfall)
                    .windSpeedKmh(Math.round(windSpeed * 10.0) / 10.0)
                    .weatherCondition(condition)
                    .season(deriveSeason())
                    .forecastSummary(condition + " conditions, temp " + temp + "°C, humidity " + humidity + "%")
                    .dataSource("OPENWEATHER")
                    .build();

        } catch (Exception e) {
            log.error("OpenWeatherMap call failed: {}", e.getMessage());
            throw new RuntimeException("Weather service unavailable: " + e.getMessage());
        }
    }

    private String deriveSeason() {
        int m = java.time.LocalDate.now().getMonthValue();
        if (m >= 6 && m <= 10) return "KHARIF";
        if (m >= 11 || m <= 2) return "RABI";
        return "ZAID";
    }

    private double toDouble(Object v) {
        return v instanceof Number n ? n.doubleValue() : 0.0;
    }
}