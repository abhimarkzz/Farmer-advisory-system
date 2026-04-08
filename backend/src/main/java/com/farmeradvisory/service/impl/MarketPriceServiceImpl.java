package com.farmeradvisory.service.impl;

import com.farmeradvisory.dto.request.MarketPriceRequest;
import com.farmeradvisory.dto.response.MarketPriceResponse;
import com.farmeradvisory.entity.Crop;
import com.farmeradvisory.entity.MarketPrice;
import com.farmeradvisory.exception.ResourceNotFoundException;
import com.farmeradvisory.integration.market.MockMarketDataProvider;
import com.farmeradvisory.repository.CropRepository;
import com.farmeradvisory.repository.MarketPriceRepository;
import com.farmeradvisory.service.MarketPriceService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class MarketPriceServiceImpl implements MarketPriceService {

    private final MarketPriceRepository marketPriceRepository;
    private final CropRepository cropRepository;
    private final MockMarketDataProvider mockProvider;

    // ─── Queries ──────────────────────────────────────────────────────────────

    @Override
    @Transactional
    public List<MarketPriceResponse> getTodayPricesForCrop(Long cropId) {
        LocalDate today = LocalDate.now();
        List<MarketPrice> prices = marketPriceRepository.findTodayPricesForCrop(cropId, today);

        // Seed mock data on first call if DB is empty for today
        if (prices.isEmpty()) {
            Crop crop = findCropOrThrow(cropId);
            log.info("No market prices found for crop {} today — seeding mock data", crop.getName());
            List<MarketPrice> mocked = mockProvider.generateForCrop(crop);
            prices = marketPriceRepository.saveAll(mocked);
        }

        return prices.stream().map(MarketPriceResponse::from).toList();
    }

    @Override
    public List<MarketPriceResponse> getPricesByState(String state) {
        return marketPriceRepository
                .findByStateIgnoreCaseAndPriceDateOrderByModalPricePerQuintalDesc(state, LocalDate.now())
                .stream().map(MarketPriceResponse::from).toList();
    }

    @Override
    @Transactional
    public List<MarketPriceResponse> getPriceHistory(Long cropId, String marketName) {
        List<MarketPrice> history =
                marketPriceRepository.findTop30ByCropIdAndMarketNameIgnoreCaseOrderByPriceDateDesc(
                        cropId, marketName);

        // Seed 30-day history if not yet available
        if (history.isEmpty()) {
            Crop crop = findCropOrThrow(cropId);
            log.info("No history for crop {} in {} — seeding mock history", crop.getName(), marketName);
            // Use first mandi details as stand-in
            history = marketPriceRepository.saveAll(
                    mockProvider.generateHistory(crop, marketName, marketName, "India"));
        }

        return history.stream().map(MarketPriceResponse::from).toList();
    }

    @Override
    public MarketPriceResponse getLatestPrice(Long cropId, String marketName) {
        return marketPriceRepository
                .findTopByCropIdAndMarketNameIgnoreCaseOrderByPriceDateDesc(cropId, marketName)
                .map(MarketPriceResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "No price found for crop " + cropId + " in market: " + marketName));
    }

    // ─── Manual entry ─────────────────────────────────────────────────────────

    @Override
    @Transactional
    public MarketPriceResponse addPrice(MarketPriceRequest req) {
        Crop crop = findCropOrThrow(req.getCropId());
        LocalDate date = req.getPriceDate() != null ? req.getPriceDate() : LocalDate.now();

        MarketPrice.PriceTrend trend = computeTrend(req.getCropId(), req.getMarketName(),
                req.getModalPricePerQuintal());

        MarketPrice mp = MarketPrice.builder()
                .crop(crop)
                .marketName(req.getMarketName())
                .district(req.getDistrict())
                .state(req.getState())
                .minPricePerQuintal(req.getMinPricePerQuintal())
                .maxPricePerQuintal(req.getMaxPricePerQuintal())
                .modalPricePerQuintal(req.getModalPricePerQuintal())
                .priceDate(date)
                .unit(req.getUnit() != null ? req.getUnit() : "QUINTAL")
                .trend(trend)
                .dataSource("MANUAL")
                .build();

        return MarketPriceResponse.from(marketPriceRepository.save(mp));
    }

    @Override
    @Transactional
    public MarketPriceResponse updatePrice(Long id, MarketPriceRequest req) {
        MarketPrice mp = marketPriceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("MarketPrice", id));

        mp.setMinPricePerQuintal(req.getMinPricePerQuintal());
        mp.setMaxPricePerQuintal(req.getMaxPricePerQuintal());
        mp.setModalPricePerQuintal(req.getModalPricePerQuintal());
        if (req.getPriceDate() != null) mp.setPriceDate(req.getPriceDate());
        if (req.getUnit() != null) mp.setUnit(req.getUnit());

        return MarketPriceResponse.from(marketPriceRepository.save(mp));
    }

    @Override
    @Transactional
    public void deletePrice(Long id) {
        if (!marketPriceRepository.existsById(id))
            throw new ResourceNotFoundException("MarketPrice", id);
        marketPriceRepository.deleteById(id);
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    private Crop findCropOrThrow(Long id) {
        return cropRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Crop", id));
    }

    /**
     * Compare new price against latest stored price to determine trend.
     */
    private MarketPrice.PriceTrend computeTrend(Long cropId, String marketName, double newModal) {
        return marketPriceRepository
                .findTopByCropIdAndMarketNameIgnoreCaseOrderByPriceDateDesc(cropId, marketName)
                .map(prev -> {
                    double diff = newModal - prev.getModalPricePerQuintal();
                    if (diff > prev.getModalPricePerQuintal() * 0.02)  return MarketPrice.PriceTrend.RISING;
                    if (diff < -prev.getModalPricePerQuintal() * 0.02) return MarketPrice.PriceTrend.FALLING;
                    return MarketPrice.PriceTrend.STABLE;
                })
                .orElse(MarketPrice.PriceTrend.STABLE);
    }
}