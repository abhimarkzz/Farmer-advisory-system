package com.farmeradvisory.integration.weather;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.time.Month;
import java.time.MonthDay;
import java.util.Map;
import java.util.Random;

/**
 * Active when app.weather.provider=mock (default).
 * Returns realistic season-aware weather for Indian locations.
 */
@Component
@ConditionalOnProperty(name = "app.weather.provider", havingValue = "mock", matchIfMissing = true)
public class MockWeatherClient implements WeatherClient {

    private static final Random RNG = new Random();

    // Base temperatures by Indian season
    private static final Map<String, double[]> SEASON_TEMPS = Map.of(
        "KHARIF",   new double[]{28.0, 35.0},
        "RABI",     new double[]{12.0, 22.0},
        "ZAID",     new double[]{38.0, 45.0},
        "WINTER",   new double[]{8.0,  18.0}
    );

    @Override
    public WeatherData getWeatherByDistrict(String district, String state) {
        String season = deriveSeason();
        double[] tempRange = SEASON_TEMPS.getOrDefault(season, new double[]{25.0, 32.0});
        double temp = tempRange[0] + RNG.nextDouble() * (tempRange[1] - tempRange[0]);

        boolean isRainySeason = season.equals("KHARIF");
        double rainfall = isRainySeason ? 5 + RNG.nextDouble() * 25 : RNG.nextDouble() * 3;
        String condition = rainfall > 10 ? "RAINY" : rainfall > 3 ? "PARTLY_CLOUDY" : "SUNNY";

        return WeatherData.builder()
                .location(district + ", " + state)
                .district(district)
                .state(state)
                .temperatureCelsius(round(temp))
                .feelsLikeCelsius(round(temp + (isRainySeason ? -2 : 2)))
                .humidityPercent(isRainySeason ? 70 + RNG.nextInt(25) : 30 + RNG.nextInt(30))
                .rainfallMm(round(rainfall))
                .windSpeedKmh(round(5 + RNG.nextDouble() * 20))
                .weatherCondition(condition)
                .season(season)
                .forecastSummary(buildForecastSummary(season, condition, temp))
                .dataSource("MOCK")
                .build();
    }

    @Override
    public WeatherData getWeatherByCoordinates(double lat, double lon) {
        return getWeatherByDistrict("Location(" + lat + "," + lon + ")", "India");
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    private String deriveSeason() {
        int month = java.time.LocalDate.now().getMonthValue();
        if (month >= 6 && month <= 10) return "KHARIF";
        if (month >= 11 || month <= 2) return "RABI";
        if (month >= 3 && month <= 5)  return "ZAID";
        return "KHARIF";
    }

    private String buildForecastSummary(String season, String condition, double temp) {
        return String.format(
            "Current: %s at %.1f°C. Next 3 days: %s conditions expected. %s",
            condition, temp,
            condition.equals("RAINY") ? "continued rain with possible heavy showers" : "mostly dry with occasional clouds",
            season.equals("KHARIF") ? "Good moisture for sowing." : "Ideal for harvesting."
        );
    }

    private double round(double v) {
        return Math.round(v * 10.0) / 10.0;
    }
}