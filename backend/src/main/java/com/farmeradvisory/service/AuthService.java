package com.farmeradvisory.service;

import com.farmeradvisory.dto.request.LoginRequest;
import com.farmeradvisory.dto.request.RegisterRequest;
import com.farmeradvisory.dto.response.AuthResponse;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    AuthResponse refreshToken(String refreshToken);
}