package com.farmeradvisory.controller;

import com.farmeradvisory.dto.request.AdvisoryRequest;
import com.farmeradvisory.dto.response.AdvisoryResponse;
import com.farmeradvisory.service.AdvisoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/advisories")
@RequiredArgsConstructor
public class AdvisoryController {

    private final AdvisoryService advisoryService;

    // ─── Public browse ────────────────────────────────────────────────────────

    @GetMapping
    public ResponseEntity<Page<AdvisoryResponse>> list(
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(advisoryService.listAdvisories(pageable));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AdvisoryResponse> getOne(@PathVariable Long id) {
        return ResponseEntity.ok(advisoryService.getAdvisoryById(id));
    }

    @GetMapping("/crop/{cropId}")
    public ResponseEntity<Page<AdvisoryResponse>> byCrop(
            @PathVariable Long cropId,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        return ResponseEntity.ok(advisoryService.getAdvisoriesByCrop(cropId, pageable));
    }

    // ─── Smart recommendations (authenticated) ────────────────────────────────

    @GetMapping("/recommendations")
    public ResponseEntity<List<AdvisoryResponse>> recommendations(
            @RequestParam String district,
            @RequestParam String state,
            @RequestParam(required = false) Long cropId,
            @RequestParam(required = false) String soilType) {
        return ResponseEntity.ok(
                advisoryService.getRecommendations(district, state, cropId, soilType));
    }

    // ─── Expert / Admin CRUD ──────────────────────────────────────────────────

    @PostMapping
    @PreAuthorize("hasAnyRole('EXPERT','ADMIN')")
    public ResponseEntity<AdvisoryResponse> create(
            @AuthenticationPrincipal UserDetails principal,
            @Valid @RequestBody AdvisoryRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(advisoryService.createAdvisory(principal.getUsername(), req));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('EXPERT','ADMIN')")
    public ResponseEntity<AdvisoryResponse> update(
            @PathVariable Long id,
            @Valid @RequestBody AdvisoryRequest req) {
        return ResponseEntity.ok(advisoryService.updateAdvisory(id, req));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        advisoryService.deleteAdvisory(id);
        return ResponseEntity.noContent().build();
    }
}