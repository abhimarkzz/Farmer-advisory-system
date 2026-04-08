package com.farmeradvisory.service;

import com.farmeradvisory.dto.request.MarketPriceRequest;
import com.farmeradvisory.dto.response.MarketPriceResponse;

import java.util.List;

public interface MarketPriceService {

    // ─── Queries ──────────────────────────────────────────────────────────────

    /** Today's prices for a crop across all markets (mock-seeded if missing). */
    List<MarketPriceResponse> getTodayPricesForCrop(Long cropId);

    /** Prices for all crops in a given state today. */
    List<MarketPriceResponse> getPricesByState(String state);

    /** 30-day price history for a crop in a specific market. */
    List<MarketPriceResponse> getPriceHistory(Long cropId, String marketName);

    /** Latest price for a crop in a specific market. */
    MarketPriceResponse getLatestPrice(Long cropId, String marketName);

    // ─── Manual entry (Admin / Expert) ───────────────────────────────────────

    MarketPriceResponse addPrice(MarketPriceRequest request);
    MarketPriceResponse updatePrice(Long id, MarketPriceRequest request);
    void deletePrice(Long id);
}