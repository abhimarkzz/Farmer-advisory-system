package com.farmeradvisory.service;

import com.farmeradvisory.dto.request.AdvisoryRequest;
import com.farmeradvisory.dto.response.AdvisoryResponse;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.List;

public interface AdvisoryService {

    // ─── Public browse ────────────────────────────────────────────────────────
    Page<AdvisoryResponse> listAdvisories(Pageable pageable);
    AdvisoryResponse getAdvisoryById(Long id);
    Page<AdvisoryResponse> getAdvisoriesByCrop(Long cropId, Pageable pageable);

    // ─── Smart recommendations (engine-powered) ───────────────────────────────
    List<AdvisoryResponse> getRecommendations(String district, String state,
                                               Long cropId, String soilType);

    // ─── Expert / Admin CRUD ──────────────────────────────────────────────────
    AdvisoryResponse createAdvisory(String expertEmail, AdvisoryRequest request);
    AdvisoryResponse updateAdvisory(Long id, AdvisoryRequest request);
    void deleteAdvisory(Long id);
}