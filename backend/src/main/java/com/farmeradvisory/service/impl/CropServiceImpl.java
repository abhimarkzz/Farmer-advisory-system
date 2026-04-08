package com.farmeradvisory.service.impl;

import com.farmeradvisory.dto.request.CropRequest;
import com.farmeradvisory.dto.request.FarmerCropRequest;
import com.farmeradvisory.dto.response.CropResponse;
import com.farmeradvisory.dto.response.FarmerCropResponse;
import com.farmeradvisory.entity.Crop;
import com.farmeradvisory.entity.FarmerCrop;
import com.farmeradvisory.entity.User;
import com.farmeradvisory.exception.ConflictException;
import com.farmeradvisory.exception.ResourceNotFoundException;
import com.farmeradvisory.repository.CropRepository;
import com.farmeradvisory.repository.FarmerCropRepository;
import com.farmeradvisory.repository.UserRepository;
import com.farmeradvisory.service.CropService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CropServiceImpl implements CropService {

    private final CropRepository cropRepository;
    private final FarmerCropRepository farmerCropRepository;
    private final UserRepository userRepository;

    // ─── Catalogue ────────────────────────────────────────────────────────────

    @Override
    public List<CropResponse> getAllCrops() {
        return cropRepository.findByActiveTrue().stream()
                .map(CropResponse::from).toList();
    }

    @Override
    public CropResponse getCropById(Long id) {
        return CropResponse.from(findCropOrThrow(id));
    }

    @Override
    public List<CropResponse> getCropsBySeason(Crop.Season season) {
        return cropRepository.findBySeasonAndActiveTrue(season).stream()
                .map(CropResponse::from).toList();
    }

    @Override
    public List<CropResponse> getCropsByType(Crop.CropType type) {
        return cropRepository.findByCropTypeAndActiveTrue(type).stream()
                .map(CropResponse::from).toList();
    }

    // ─── Admin CRUD ───────────────────────────────────────────────────────────

    @Override
    @Transactional
    public CropResponse createCrop(CropRequest req) {
        if (cropRepository.existsByNameIgnoreCase(req.getName()))
            throw new ConflictException("Crop already exists: " + req.getName());

        Crop crop = Crop.builder()
                .name(req.getName()).localName(req.getLocalName())
                .season(req.getSeason()).cropType(req.getCropType())
                .description(req.getDescription())
                .minTemperature(req.getMinTemperature()).maxTemperature(req.getMaxTemperature())
                .minRainfall(req.getMinRainfall()).maxRainfall(req.getMaxRainfall())
                .suitableSoilTypes(req.getSuitableSoilTypes())
                .durationDays(req.getDurationDays()).statesGrown(req.getStatesGrown())
                .build();

        return CropResponse.from(cropRepository.save(crop));
    }

    @Override
    @Transactional
    public CropResponse updateCrop(Long id, CropRequest req) {
        Crop crop = findCropOrThrow(id);
        crop.setName(req.getName()); crop.setLocalName(req.getLocalName());
        crop.setSeason(req.getSeason()); crop.setCropType(req.getCropType());
        crop.setDescription(req.getDescription());
        crop.setMinTemperature(req.getMinTemperature()); crop.setMaxTemperature(req.getMaxTemperature());
        crop.setMinRainfall(req.getMinRainfall()); crop.setMaxRainfall(req.getMaxRainfall());
        crop.setSuitableSoilTypes(req.getSuitableSoilTypes());
        crop.setDurationDays(req.getDurationDays()); crop.setStatesGrown(req.getStatesGrown());
        return CropResponse.from(cropRepository.save(crop));
    }

    @Override
    @Transactional
    public void deleteCrop(Long id) {
        Crop crop = findCropOrThrow(id);
        crop.setActive(false);          // soft delete
        cropRepository.save(crop);
    }

    // ─── Farmer crops ─────────────────────────────────────────────────────────

    @Override
    public List<FarmerCropResponse> getMycrops(Long farmerId) {
        return farmerCropRepository.findByFarmerIdOrderByCreatedAtDesc(farmerId).stream()
                .map(FarmerCropResponse::from).toList();
    }

    @Override
    @Transactional
    public FarmerCropResponse addFarmerCrop(Long farmerId, FarmerCropRequest req) {
        User farmer = userRepository.findById(farmerId)
                .orElseThrow(() -> new ResourceNotFoundException("User", farmerId));
        Crop crop = findCropOrThrow(req.getCropId());

        FarmerCrop fc = FarmerCrop.builder()
                .farmer(farmer).crop(crop)
                .sowingDate(req.getSowingDate())
                .expectedHarvestDate(req.getExpectedHarvestDate())
                .landAreaAcres(req.getLandAreaAcres())
                .district(req.getDistrict()).state(req.getState())
                .soilType(req.getSoilType()).notes(req.getNotes())
                .build();

        return FarmerCropResponse.from(farmerCropRepository.save(fc));
    }

    @Override
    @Transactional
    public FarmerCropResponse updateFarmerCrop(Long farmerId, Long farmerCropId, FarmerCropRequest req) {
        FarmerCrop fc = farmerCropRepository.findByIdAndFarmerId(farmerCropId, farmerId)
                .orElseThrow(() -> new ResourceNotFoundException("FarmerCrop", farmerCropId));

        if (req.getCropId() != null && !req.getCropId().equals(fc.getCrop().getId()))
            fc.setCrop(findCropOrThrow(req.getCropId()));

        fc.setSowingDate(req.getSowingDate());
        fc.setExpectedHarvestDate(req.getExpectedHarvestDate());
        fc.setLandAreaAcres(req.getLandAreaAcres());
        fc.setDistrict(req.getDistrict()); fc.setState(req.getState());
        fc.setSoilType(req.getSoilType()); fc.setNotes(req.getNotes());
        if (req.getStatus() != null) fc.setStatus(req.getStatus());

        return FarmerCropResponse.from(farmerCropRepository.save(fc));
    }

    @Override
    @Transactional
    public void removeFarmerCrop(Long farmerId, Long farmerCropId) {
        FarmerCrop fc = farmerCropRepository.findByIdAndFarmerId(farmerCropId, farmerId)
                .orElseThrow(() -> new ResourceNotFoundException("FarmerCrop", farmerCropId));
        farmerCropRepository.delete(fc);
    }

    // ─── Helper ───────────────────────────────────────────────────────────────

    private Crop findCropOrThrow(Long id) {
        return cropRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Crop", id));
    }
}