package com.farmeradvisory.repository;

import com.farmeradvisory.entity.Crop;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CropRepository extends JpaRepository<Crop, Long> {

    List<Crop> findBySeasonAndActiveTrue(Crop.Season season);

    List<Crop> findByCropTypeAndActiveTrue(Crop.CropType cropType);

    List<Crop> findByActiveTrue();

    boolean existsByNameIgnoreCase(String name);

    // Find crops suitable for given temperature range
    @Query("""
        SELECT c FROM Crop c
        WHERE c.active = true
          AND c.minTemperature <= :temp
          AND c.maxTemperature >= :temp
    """)
    List<Crop> findSuitableByTemperature(Double temp);

    // Find crops whose suitableSoilTypes contains the given soil
    @Query("""
        SELECT c FROM Crop c
        WHERE c.active = true
          AND LOWER(c.suitableSoilTypes) LIKE LOWER(CONCAT('%', :soilType, '%'))
    """)
    List<Crop> findBySoilType(String soilType);
}