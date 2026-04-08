package com.farmeradvisory.repository;

import com.farmeradvisory.entity.Advisory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AdvisoryRepository extends JpaRepository<Advisory, Long> {

    Page<Advisory> findByPublishedTrue(Pageable pageable);

    Page<Advisory> findByCropIdAndPublishedTrue(Long cropId, Pageable pageable);

    Page<Advisory> findByAdvisoryTypeAndPublishedTrue(Advisory.AdvisoryType type, Pageable pageable);

    Page<Advisory> findBySeverityAndPublishedTrue(Advisory.Severity severity, Pageable pageable);

    // Advisories relevant to a farmer: match region + season + crop
    @Query("""
        SELECT a FROM Advisory a
        WHERE a.published = true
          AND (a.targetRegion IS NULL
               OR LOWER(a.targetRegion) LIKE LOWER(CONCAT('%', :region, '%')))
          AND (a.targetSeason IS NULL OR a.targetSeason = :season)
          AND (a.crop IS NULL OR a.crop.id = :cropId)
        ORDER BY a.severity DESC, a.createdAt DESC
    """)
    List<Advisory> findRelevantAdvisories(String region, String season, Long cropId);

    @Query("""
        SELECT a FROM Advisory a
        WHERE a.published = true
          AND (a.targetRegion IS NULL
               OR LOWER(a.targetRegion) LIKE LOWER(CONCAT('%', :region, '%')))
          AND (a.targetSeason IS NULL OR a.targetSeason = :season)
        ORDER BY a.severity DESC, a.createdAt DESC
    """)
    List<Advisory> findGeneralAdvisories(String region, String season);
}