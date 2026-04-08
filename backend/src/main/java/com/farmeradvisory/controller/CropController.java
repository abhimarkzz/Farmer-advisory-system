package com.farmeradvisory.controller;

import com.farmeradvisory.dto.request.CropRequest;
import com.farmeradvisory.dto.request.FarmerCropRequest;
import com.farmeradvisory.dto.response.CropResponse;
import com.farmeradvisory.dto.response.FarmerCropResponse;
import com.farmeradvisory.entity.Crop;
import com.farmeradvisory.security.CustomUserDetails;
import com.farmeradvisory.service.CropService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class CropController {

    private final CropService cropService;

    // ─── Public catalogue ─────────────────────────────────────────────────────

    @GetMapping("/api/crops")
    public ResponseEntity<List<CropResponse>> listCrops(
            @RequestParam(required = false) Crop.Season season,
            @RequestParam(required = false) Crop.CropType type) {

        if (season != null) return ResponseEntity.ok(cropService.getCropsBySeason(season));
        if (type   != null) return ResponseEntity.ok(cropService.getCropsByType(type));
        return ResponseEntity.ok(cropService.getAllCrops());
    }

    @GetMapping("/api/crops/{id}")
    public ResponseEntity<CropResponse> getCrop(@PathVariable Long id) {
        return ResponseEntity.ok(cropService.getCropById(id));
    }

    // ─── Admin / Expert management ────────────────────────────────────────────

    @PostMapping("/api/crops")
    @PreAuthorize("hasAnyRole('ADMIN','EXPERT')")
    public ResponseEntity<CropResponse> createCrop(@Valid @RequestBody CropRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(cropService.createCrop(req));
    }

    @PutMapping("/api/crops/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','EXPERT')")
    public ResponseEntity<CropResponse> updateCrop(
            @PathVariable Long id, @Valid @RequestBody CropRequest req) {
        return ResponseEntity.ok(cropService.updateCrop(id, req));
    }

    @DeleteMapping("/api/crops/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deleteCrop(@PathVariable Long id) {
        cropService.deleteCrop(id);
        return ResponseEntity.noContent().build();
    }

    // ─── Farmer's own crops (/api/my-crops) ───────────────────────────────────

    @GetMapping("/api/my-crops")
    public ResponseEntity<List<FarmerCropResponse>> mycrops(
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(cropService.getMycrops(principal.getUser().getId()));
    }

    @PostMapping("/api/my-crops")
    public ResponseEntity<FarmerCropResponse> addMyCrop(
            @AuthenticationPrincipal CustomUserDetails principal,
            @Valid @RequestBody FarmerCropRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(cropService.addFarmerCrop(principal.getUser().getId(), req));
    }

    @PutMapping("/api/my-crops/{id}")
    public ResponseEntity<FarmerCropResponse> updateMyCrop(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable Long id,
            @Valid @RequestBody FarmerCropRequest req) {
        return ResponseEntity.ok(cropService.updateFarmerCrop(principal.getUser().getId(), id, req));
    }

    @DeleteMapping("/api/my-crops/{id}")
    public ResponseEntity<Void> removeMyCrop(
            @AuthenticationPrincipal CustomUserDetails principal,
            @PathVariable Long id) {
        cropService.removeFarmerCrop(principal.getUser().getId(), id);
        return ResponseEntity.noContent().build();
    }
}