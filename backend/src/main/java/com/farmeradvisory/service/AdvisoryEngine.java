package com.farmeradvisory.service;

import com.farmeradvisory.entity.Advisory;
import com.farmeradvisory.entity.Advisory.AdvisoryType;
import com.farmeradvisory.entity.Advisory.Severity;
import com.farmeradvisory.entity.Crop;
import com.farmeradvisory.integration.weather.WeatherData;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

/**
 * Stateless rule engine. Each evaluate* method returns zero or more
 * transient (unsaved) Advisory objects that the AdvisoryService
 * can persist or return directly as recommendations.
 */
@Component
public class AdvisoryEngine {

    /**
     * Entry point — evaluate all rules for one farmer's context.
     */
    public List<Advisory> evaluate(WeatherData weather, Crop crop, String soilType) {
        List<Advisory> advisories = new ArrayList<>();

        advisories.addAll(evaluateWeather(weather));
        if (crop != null) advisories.addAll(evaluateCropSuitability(weather, crop, soilType));
        advisories.addAll(evaluateSoil(soilType, weather.getSeason()));
        advisories.addAll(evaluateIrrigation(weather, crop));

        return advisories;
    }

    // ─── Rule set 1: Weather alerts ───────────────────────────────────────────

    public List<Advisory> evaluateWeather(WeatherData w) {
        List<Advisory> out = new ArrayList<>();

        // Extreme heat
        if (w.getTemperatureCelsius() >= 42) {
            out.add(build(AdvisoryType.WEATHER_ALERT, Severity.CRITICAL,
                "Extreme Heat Warning",
                "Temperature at " + w.getTemperatureCelsius() + "°C. Avoid fieldwork between 11am–4pm. "
                + "Increase irrigation frequency. Apply mulch to retain soil moisture."));
        } else if (w.getTemperatureCelsius() >= 38) {
            out.add(build(AdvisoryType.WEATHER_ALERT, Severity.HIGH,
                "High Temperature Advisory",
                "Temperatures above 38°C. Water crops in early morning or evening. "
                + "Watch for heat stress symptoms: leaf curl, wilting."));
        }

        // Cold wave
        if (w.getTemperatureCelsius() <= 5) {
            out.add(build(AdvisoryType.WEATHER_ALERT, Severity.HIGH,
                "Cold Wave Alert",
                "Temperature at " + w.getTemperatureCelsius() + "°C. Cover nursery seedlings. "
                + "Apply light irrigation to create frost protection layer. "
                + "Delay any sowing activity until temperature rises above 10°C."));
        }

        // Heavy rainfall
        if (w.getRainfallMm() >= 50) {
            out.add(build(AdvisoryType.WEATHER_ALERT, Severity.HIGH,
                "Heavy Rainfall Alert",
                "Rainfall at " + w.getRainfallMm() + " mm recorded. Ensure proper field drainage. "
                + "Suspend pesticide/fertilizer application for 48–72 hours. "
                + "Check for waterlogging in low-lying areas."));
        } else if (w.getRainfallMm() >= 20) {
            out.add(build(AdvisoryType.WEATHER_ALERT, Severity.MEDIUM,
                "Moderate Rainfall — Irrigation Pause Recommended",
                "Received " + w.getRainfallMm() + " mm of rain. Pause irrigation for 24–48 hours. "
                + "Good opportunity to apply top-dress fertilizer before next irrigation."));
        }

        // High humidity — disease risk
        if (w.getHumidityPercent() >= 80 && w.getTemperatureCelsius() >= 25) {
            out.add(build(AdvisoryType.PEST_DISEASE, Severity.MEDIUM,
                "Fungal Disease Risk — High Humidity",
                "Humidity at " + w.getHumidityPercent() + "%. High risk of fungal infections "
                + "(blast, blight, powdery mildew). Ensure adequate plant spacing for air circulation. "
                + "Consider preventive fungicide spray if symptoms appear."));
        }

        return out;
    }

    // ─── Rule set 2: Crop suitability ─────────────────────────────────────────

    public List<Advisory> evaluateCropSuitability(WeatherData w, Crop crop, String soilType) {
        List<Advisory> out = new ArrayList<>();
        double temp = w.getTemperatureCelsius();

        // Temperature out of crop's ideal range
        if (temp < crop.getMinTemperature()) {
            out.add(build(AdvisoryType.SOWING_RECOMMENDATION, Severity.HIGH,
                crop.getName() + " — Temperature Below Optimal Range",
                "Current temperature (" + temp + "°C) is below the minimum optimal (" 
                + crop.getMinTemperature() + "°C) for " + crop.getName() + ". "
                + "Consider delaying sowing or using cold-tolerant varieties. "
                + "Apply potassium-rich fertilizer to improve cold tolerance."));
        } else if (temp > crop.getMaxTemperature()) {
            out.add(build(AdvisoryType.SOWING_RECOMMENDATION, Severity.HIGH,
                crop.getName() + " — Temperature Exceeds Optimal Range",
                "Current temperature (" + temp + "°C) exceeds maximum optimal (" 
                + crop.getMaxTemperature() + "°C) for " + crop.getName() + ". "
                + "Increase irrigation. Consider shade nets for nursery beds. "
                + "Look for heat-tolerant varieties."));
        }

        // Rainfall vs crop needs
        if (w.getRainfallMm() < 2 && w.getTemperatureCelsius() > 30) {
            out.add(build(AdvisoryType.IRRIGATION, Severity.MEDIUM,
                crop.getName() + " — Low Rainfall, Irrigation Needed",
                "Insufficient rainfall for " + crop.getName() + " at current temperatures. "
                + "Schedule supplemental irrigation. Drip or sprinkler irrigation recommended "
                + "to conserve water during dry spell."));
        }

        // Soil mismatch
        if (soilType != null && !crop.getSuitableSoilTypes().toUpperCase().contains(soilType.toUpperCase())) {
            out.add(build(AdvisoryType.GENERAL, Severity.MEDIUM,
                crop.getName() + " — Soil Type Mismatch",
                soilType + " soil may not be ideal for " + crop.getName() + ". "
                + "Recommended soil types: " + crop.getSuitableSoilTypes() + ". "
                + "Consider soil amendment (adding organic matter/sand) or choosing a more suitable crop."));
        }

        return out;
    }

    // ─── Rule set 3: Soil advisory ────────────────────────────────────────────

    public List<Advisory> evaluateSoil(String soilType, String season) {
        List<Advisory> out = new ArrayList<>();
        if (soilType == null) return out;

        switch (soilType.toUpperCase()) {
            case "SANDY" -> out.add(build(AdvisoryType.FERTILIZER, Severity.LOW,
                "Sandy Soil — Nutrient Management",
                "Sandy soils have low nutrient-holding capacity. Apply fertilizer in split doses. "
                + "Add organic compost (2–3 tonnes/acre) to improve water retention. "
                + "Mulching is highly recommended during " + season + " season."));

            case "CLAY" -> out.add(build(AdvisoryType.IRRIGATION, Severity.LOW,
                "Clay Soil — Drainage Advisory",
                "Clay soils retain excess water. Ensure proper field drainage channels. "
                + "Avoid over-irrigation. Consider raised bed farming for vegetable crops. "
                + "Add gypsum to improve soil structure."));

            case "BLACK" -> out.add(build(AdvisoryType.GENERAL, Severity.LOW,
                "Black Soil (Regur) — Moisture Retention Advisory",
                "Black soil retains moisture well. Reduce irrigation frequency. "
                + "Ideal for cotton, sorghum, and wheat. "
                + "Deep ploughing recommended before " + season + " sowing."));

            case "RED" -> out.add(build(AdvisoryType.FERTILIZER, Severity.LOW,
                "Red Soil — Iron & Micronutrient Advisory",
                "Red soils can be deficient in nitrogen and phosphorus. "
                + "Apply NPK fertilizer as per soil test recommendations. "
                + "Green manuring helps improve organic content."));
        }
        return out;
    }

    // ─── Rule set 4: Irrigation ───────────────────────────────────────────────

    public List<Advisory> evaluateIrrigation(WeatherData w, Crop crop) {
        List<Advisory> out = new ArrayList<>();

        // Very low humidity + high temp + no rain = drought stress signal
        if (w.getHumidityPercent() < 30 && w.getTemperatureCelsius() > 35 && w.getRainfallMm() < 1) {
            out.add(build(AdvisoryType.IRRIGATION, Severity.HIGH,
                "Drought Stress Conditions Detected",
                "Low humidity (" + w.getHumidityPercent() + "%), high temperature (" 
                + w.getTemperatureCelsius() + "°C), and no recent rainfall. "
                + "Immediate irrigation required. Prefer drip irrigation to minimise water loss. "
                + "Mulch crop rows to retain soil moisture."));
        }

        return out;
    }

    // ─── Factory helper ───────────────────────────────────────────────────────

    private Advisory build(AdvisoryType type, Severity severity, String title, String content) {
        return Advisory.builder()
                .advisoryType(type)
                .severity(severity)
                .title(title)
                .content(content)
                .published(true)
                .build();
    }
}