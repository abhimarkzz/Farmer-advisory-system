package com.farmeradvisory.service.impl;

import com.farmeradvisory.dto.request.AdvisoryRequest;
import com.farmeradvisory.dto.response.AdvisoryResponse;
import com.farmeradvisory.entity.Advisory;
import com.farmeradvisory.entity.Crop;
import com.farmeradvisory.entity.User;
import com.farmeradvisory.exception.ResourceNotFoundException;
import com.farmeradvisory.integration.weather.WeatherData;
import com.farmeradvisory.repository.AdvisoryRepository;
import com.farmeradvisory.repository.CropRepository;
import com.farmeradvisory.repository.UserRepository;
import com.farmeradvisory.service.AdvisoryEngine;
import com.farmeradvisory.service.AdvisoryService;
import com.farmeradvisory.service.WeatherService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdvisoryServiceImpl implements AdvisoryService {

    private final AdvisoryRepository advisoryRepository;
    private final CropRepository cropRepository;
    private final UserRepository userRepository;
    private final WeatherService weatherService;
    private final AdvisoryEngine advisoryEngine;

    // ─── Browse ───────────────────────────────────────────────────────────────

    @Override
    public Page<AdvisoryResponse> listAdvisories(Pageable pageable) {
        return advisoryRepository.findByPublishedTrue(pageable).map(AdvisoryResponse::from);
    }

    @Override
    public AdvisoryResponse getAdvisoryById(Long id) {
        return AdvisoryResponse.from(findOrThrow(id));
    }

    @Override
    public Page<AdvisoryResponse> getAdvisoriesByCrop(Long cropId, Pageable pageable) {
        return advisoryRepository.findByCropIdAndPublishedTrue(cropId, pageable)
                .map(AdvisoryResponse::from);
    }

    // ─── Smart recommendations ────────────────────────────────────────────────

    @Override
    public List<AdvisoryResponse> getRecommendations(
            String district, String state, Long cropId, String soilType) {

        // 1. Fetch live (or mocked) weather
        WeatherData weather = weatherService.getWeather(district, state);

        // 2. Load crop if provided
        Crop crop = cropId != null
                ? cropRepository.findById(cropId).orElse(null)
                : null;

        // 3. Run the rule engine → transient advisory objects
        List<Advisory> engineAdvisories = advisoryEngine.evaluate(weather, crop, soilType);

        // 4. Also pull stored expert advisories relevant to this context
        List<Advisory> storedAdvisories = crop != null
                ? advisoryRepository.findRelevantAdvisories(district, weather.getSeason(), cropId)
                : advisoryRepository.findGeneralAdvisories(district, weather.getSeason());

        // 5. Merge — engine advisories first (real-time), then stored
        List<AdvisoryResponse> result = new ArrayList<>(
                engineAdvisories.stream().map(AdvisoryResponse::from).toList()
        );
        storedAdvisories.stream()
                .map(AdvisoryResponse::from)
                .forEach(result::add);

        return result;
    }

    // ─── Expert / Admin CRUD ──────────────────────────────────────────────────

    @Override
    @Transactional
    public AdvisoryResponse createAdvisory(String expertEmail, AdvisoryRequest req) {
        User expert = userRepository.findByEmail(expertEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User: " + expertEmail));

        Crop crop = req.getCropId() != null
                ? cropRepository.findById(req.getCropId())
                    .orElseThrow(() -> new ResourceNotFoundException("Crop", req.getCropId()))
                : null;

        Advisory advisory = Advisory.builder()
                .expert(expert)
                .crop(crop)
                .title(req.getTitle())
                .content(req.getContent())
                .advisoryType(req.getAdvisoryType())
                .severity(req.getSeverity() != null ? req.getSeverity() : Advisory.Severity.LOW)
                .targetRegion(req.getTargetRegion())
                .targetSeason(req.getTargetSeason())
                .targetSoilType(req.getTargetSoilType())
                .published(req.getPublished() != null ? req.getPublished() : true)
                .build();

        return AdvisoryResponse.from(advisoryRepository.save(advisory));
    }

    @Override
    @Transactional
    public AdvisoryResponse updateAdvisory(Long id, AdvisoryRequest req) {
        Advisory advisory = findOrThrow(id);

        advisory.setTitle(req.getTitle());
        advisory.setContent(req.getContent());
        advisory.setAdvisoryType(req.getAdvisoryType());
        advisory.setSeverity(req.getSeverity() != null ? req.getSeverity() : advisory.getSeverity());
        advisory.setTargetRegion(req.getTargetRegion());
        advisory.setTargetSeason(req.getTargetSeason());
        advisory.setTargetSoilType(req.getTargetSoilType());
        if (req.getPublished() != null) advisory.setPublished(req.getPublished());

        if (req.getCropId() != null) {
            advisory.setCrop(cropRepository.findById(req.getCropId())
                    .orElseThrow(() -> new ResourceNotFoundException("Crop", req.getCropId())));
        }

        return AdvisoryResponse.from(advisoryRepository.save(advisory));
    }

    @Override
    @Transactional
    public void deleteAdvisory(Long id) {
        Advisory advisory = findOrThrow(id);
        advisory.setPublished(false);       // soft-unpublish
        advisoryRepository.save(advisory);
    }

    // ─── Helper ───────────────────────────────────────────────────────────────

    private Advisory findOrThrow(Long id) {
        return advisoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Advisory", id));
    }
}