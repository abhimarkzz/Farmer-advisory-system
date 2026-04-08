package com.farmeradvisory.repository;

import com.farmeradvisory.entity.MarketPrice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface MarketPriceRepository extends JpaRepository<MarketPrice, Long> {

    // Latest price for a crop in a specific market
    Optional<MarketPrice> findTopByCropIdAndMarketNameIgnoreCaseOrderByPriceDateDesc(
            Long cropId, String marketName);

    // All markets for a crop on or after a given date
    List<MarketPrice> findByCropIdAndPriceDateGreaterThanEqualOrderByPriceDateDesc(
            Long cropId, LocalDate from);

    // All prices in a state for today
    List<MarketPrice> findByStateIgnoreCaseAndPriceDateOrderByModalPricePerQuintalDesc(
            String state, LocalDate date);

    // Price history for a crop + market (last N records)
    List<MarketPrice> findTop30ByCropIdAndMarketNameIgnoreCaseOrderByPriceDateDesc(
            Long cropId, String marketName);

    // Prices across markets for today
    @Query("""
        SELECT mp FROM MarketPrice mp
        WHERE mp.crop.id = :cropId
          AND mp.priceDate = :date
        ORDER BY mp.modalPricePerQuintal DESC
    """)
    List<MarketPrice> findTodayPricesForCrop(Long cropId, LocalDate date);

    boolean existsByCropIdAndMarketNameIgnoreCaseAndPriceDate(
            Long cropId, String marketName, LocalDate date);
}