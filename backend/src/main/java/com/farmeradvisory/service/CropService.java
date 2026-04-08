package com.farmeradvisory.service;

import com.farmeradvisory.dto.request.CropRequest;
import com.farmeradvisory.dto.request.FarmerCropRequest;
import com.farmeradvisory.dto.response.CropResponse;
import com.farmeradvisory.dto.response.FarmerCropResponse;
import com.farmeradvisory.entity.Crop;

import java.util.List;

public interface CropService {

    // ─── Catalogue (public) ───────────────────────────────────────────────────
    List<CropResponse> getAllCrops();
    CropResponse getCropById(Long id);
    List<CropResponse> getCropsBySeason(Crop.Season season);
    List<CropResponse> getCropsByType(Crop.CropType type);

    // ─── Admin / Expert CRUD ──────────────────────────────────────────────────
    CropResponse createCrop(CropRequest request);
    CropResponse updateCrop(Long id, CropRequest request);
    void deleteCrop(Long id);

    // ─── Farmer's own crops ───────────────────────────────────────────────────
    List<FarmerCropResponse> getMycrops(Long farmerId);
    FarmerCropResponse addFarmerCrop(Long farmerId, FarmerCropRequest request);
    FarmerCropResponse updateFarmerCrop(Long farmerId, Long farmerCropId, FarmerCropRequest request);
    void removeFarmerCrop(Long farmerId, Long farmerCropId);
}