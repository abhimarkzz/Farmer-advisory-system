package com.farmeradvisory.controller;

import com.farmeradvisory.integration.weather.WeatherData;
import com.farmeradvisory.service.WeatherService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/weather")
@RequiredArgsConstructor
public class WeatherController {

    private final WeatherService weatherService;

    @GetMapping
    public ResponseEntity<WeatherData> getWeather(
            @RequestParam String district,
            @RequestParam String state) {
        return ResponseEntity.ok(weatherService.getWeather(district, state));
    }

    @GetMapping("/coordinates")
    public ResponseEntity<WeatherData> getByCoords(
            @RequestParam double lat,
            @RequestParam double lon) {
        return ResponseEntity.ok(weatherService.getWeatherByCoords(lat, lon));
    }
}