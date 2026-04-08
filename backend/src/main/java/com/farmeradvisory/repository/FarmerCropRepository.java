package com.farmeradvisory.repository;

import com.farmeradvisory.entity.FarmerCrop;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface FarmerCropRepository extends JpaRepository<FarmerCrop, Long> {

    List<FarmerCrop> findByFarmerIdOrderByCreatedAtDesc(Long farmerId);

    List<FarmerCrop> findByFarmerIdAndStatus(Long farmerId, FarmerCrop.CropStatus status);

    Optional<FarmerCrop> findByIdAndFarmerId(Long id, Long farmerId);

    boolean existsByFarmerIdAndCropIdAndStatus(Long farmerId, Long cropId, FarmerCrop.CropStatus status);
}