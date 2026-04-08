package com.farmeradvisory.service;

import com.farmeradvisory.integration.weather.WeatherClient;
import com.farmeradvisory.integration.weather.WeatherData;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class WeatherService {

    private final WeatherClient weatherClient;

    public WeatherData getWeather(String district, String state) {
        return weatherClient.getWeatherByDistrict(district, state);
    }

    public WeatherData getWeatherByCoords(double lat, double lon) {
        return weatherClient.getWeatherByCoordinates(lat, lon);
    }
}