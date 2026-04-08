package com.farmeradvisory.integration.market;

import com.farmeradvisory.entity.Crop;
import com.farmeradvisory.entity.MarketPrice;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.*;

/**
 * Generates realistic mock mandi prices when real Agmarknet data is unavailable.
 * Prices are based on approximate MSP (Minimum Support Price) ranges for India.
 */
@Component
public class MockMarketDataProvider {

    // Base modal price per quintal (INR) by crop name
    private static final Map<String, double[]> CROP_BASE_PRICES = Map.ofEntries(
        Map.entry("wheat",       new double[]{2015, 2400}),
        Map.entry("rice",        new double[]{2183, 2600}),
        Map.entry("maize",       new double[]{1962, 2300}),
        Map.entry("soybean",     new double[]{3950, 4800}),
        Map.entry("cotton",      new double[]{6080, 7200}),
        Map.entry("groundnut",   new double[]{5550, 6800}),
        Map.entry("tomato",      new double[]{800,  3500}),    // highly volatile
        Map.entry("onion",       new double[]{600,  4000}),
        Map.entry("potato",      new double[]{700,  1800}),
        Map.entry("sugarcane",   new double[]{305,  360}),
        Map.entry("mustard",     new double[]{5050, 6000}),
        Map.entry("turmeric",    new double[]{7000, 14000})
    );

    private static final List<String[]> MAJOR_MANDIS = List.of(
        new String[]{"Azadpur Mandi",       "New Delhi",    "Delhi"},
        new String[]{"Vashi APMC",          "Navi Mumbai",  "Maharashtra"},
        new String[]{"Koyambedu Market",    "Chennai",      "Tamil Nadu"},
        new String[]{"Gaddiannaram Mandi",  "Hyderabad",    "Telangana"},
        new String[]{"Yashwanthpur APMC",   "Bengaluru",    "Karnataka"},
        new String[]{"Dhanmandi Mandi",     "Bhopal",       "Madhya Pradesh"},
        new String[]{"Khurja Mandi",        "Bulandshahr",  "Uttar Pradesh"},
        new String[]{"Rajkot APMC",         "Rajkot",       "Gujarat"}
    );

    private final Random rng = new Random();

    /**
     * Generate mock MarketPrice records for a crop across major Indian mandis.
     */
    public List<MarketPrice> generateForCrop(Crop crop) {
        String cropKey = crop.getName().toLowerCase();
        double[] priceRange = CROP_BASE_PRICES.getOrDefault(cropKey, new double[]{1500, 3000});

        List<MarketPrice> prices = new ArrayList<>();
        LocalDate today = LocalDate.now();

        for (String[] mandi : MAJOR_MANDIS) {
            double modal = priceRange[0] + rng.nextDouble() * (priceRange[1] - priceRange[0]);
            double spread = modal * 0.08;   // ±8% spread around modal

            MarketPrice mp = MarketPrice.builder()
                    .crop(crop)
                    .marketName(mandi[0])
                    .district(mandi[1])
                    .state(mandi[2])
                    .modalPricePerQuintal(round(modal))
                    .minPricePerQuintal(round(modal - spread))
                    .maxPricePerQuintal(round(modal + spread))
                    .priceDate(today)
                    .unit("QUINTAL")
                    .trend(randomTrend())
                    .dataSource("MOCK")
                    .build();

            prices.add(mp);
        }
        return prices;
    }

    /**
     * Generate 30-day price history for a single crop+market pair.
     */
    public List<MarketPrice> generateHistory(Crop crop, String marketName,
                                              String district, String state) {
        String cropKey = crop.getName().toLowerCase();
        double[] priceRange = CROP_BASE_PRICES.getOrDefault(cropKey, new double[]{1500, 3000});
        double base = (priceRange[0] + priceRange[1]) / 2;

        List<MarketPrice> history = new ArrayList<>();
        for (int i = 29; i >= 0; i--) {
            double drift = (rng.nextDouble() - 0.48) * base * 0.03; // slight upward bias
            base = Math.max(priceRange[0] * 0.8, Math.min(priceRange[1] * 1.2, base + drift));

            history.add(MarketPrice.builder()
                    .crop(crop)
                    .marketName(marketName)
                    .district(district)
                    .state(state)
                    .modalPricePerQuintal(round(base))
                    .minPricePerQuintal(round(base * 0.93))
                    .maxPricePerQuintal(round(base * 1.07))
                    .priceDate(LocalDate.now().minusDays(i))
                    .unit("QUINTAL")
                    .trend(randomTrend())
                    .dataSource("MOCK")
                    .build());
        }
        return history;
    }

    private MarketPrice.PriceTrend randomTrend() {
        int r = rng.nextInt(3);
        return r == 0 ? MarketPrice.PriceTrend.RISING
             : r == 1 ? MarketPrice.PriceTrend.FALLING
             : MarketPrice.PriceTrend.STABLE;
    }

    private double round(double v) {
        return Math.round(v * 100.0) / 100.0;
    }
}