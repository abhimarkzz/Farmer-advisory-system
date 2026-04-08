package com.farmeradvisory.controller;

import com.farmeradvisory.dto.request.MarketPriceRequest;
import com.farmeradvisory.dto.response.MarketPriceResponse;
import com.farmeradvisory.service.MarketPriceService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/market-prices")
@RequiredArgsConstructor
public class MarketPriceController {

    private final MarketPriceService marketPriceService;

    // ─── Public queries ───────────────────────────────────────────────────────

    /** Today's prices for a crop across all major mandis. */
    @GetMapping("/crop/{cropId}/today")
    public ResponseEntity<List<MarketPriceResponse>> todayPrices(@PathVariable Long cropId) {
        return ResponseEntity.ok(marketPriceService.getTodayPricesForCrop(cropId));
    }

    /** All crop prices available today in a given state. */
    @GetMapping("/state/{state}")
    public ResponseEntity<List<MarketPriceResponse>> byState(@PathVariable String state) {
        return ResponseEntity.ok(marketPriceService.getPricesByState(state));
    }

    /** 30-day price history for a crop in a specific mandi. */
    @GetMapping("/crop/{cropId}/history")
    public ResponseEntity<List<MarketPriceResponse>> history(
            @PathVariable Long cropId,
            @RequestParam String marketName) {
        return ResponseEntity.ok(marketPriceService.getPriceHistory(cropId, marketName));
    }

    /** Latest single price for a crop in a named market. */
    @GetMapping("/crop/{cropId}/latest")
    public ResponseEntity<MarketPriceResponse> latest(
            @PathVariable Long cropId,
            @RequestParam String marketName) {
        return ResponseEntity.ok(marketPriceService.getLatestPrice(cropId, marketName));
    }

    // ─── Admin / Expert manual entry ──────────────────────────────────────────

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN','EXPERT')")
    public ResponseEntity<MarketPriceResponse> addPrice(
            @Valid @RequestBody MarketPriceRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(marketPriceService.addPrice(req));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','EXPERT')")
    public ResponseEntity<MarketPriceResponse> updatePrice(
            @PathVariable Long id,
            @Valid @RequestBody MarketPriceRequest req) {
        return ResponseEntity.ok(marketPriceService.updatePrice(id, req));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deletePrice(@PathVariable Long id) {
        marketPriceService.deletePrice(id);
        return ResponseEntity.noContent().build();
    }
}