package com.farmeradvisory.integration.weather;

public interface WeatherClient {
    WeatherData getWeatherByDistrict(String district, String state);
    WeatherData getWeatherByCoordinates(double lat, double lon);
}