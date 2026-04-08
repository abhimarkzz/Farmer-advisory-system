package com.farmeradvisory.service.impl;

import com.farmeradvisory.dto.request.LoginRequest;
import com.farmeradvisory.dto.request.RegisterRequest;
import com.farmeradvisory.dto.response.AuthResponse;
import com.farmeradvisory.dto.response.UserResponse;
import com.farmeradvisory.entity.User;
import com.farmeradvisory.exception.ConflictException;
import com.farmeradvisory.exception.UnauthorizedException;
import com.farmeradvisory.repository.UserRepository;
import com.farmeradvisory.security.CustomUserDetails;
import com.farmeradvisory.security.JwtService;
import com.farmeradvisory.security.UserDetailsServiceImpl;
import com.farmeradvisory.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.*;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final UserDetailsServiceImpl userDetailsService;

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        // Uniqueness checks
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new ConflictException("Email already registered: " + request.getEmail());
        }
        if (request.getPhone() != null && userRepository.existsByPhone(request.getPhone())) {
            throw new ConflictException("Phone number already registered");
        }

        // Default role to FARMER if not provided
        User.Role role = request.getRole() != null ? request.getRole() : User.Role.FARMER;

        User user = User.builder()
                .email(request.getEmail())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .role(role)
                .build();

        userRepository.save(user);

        CustomUserDetails userDetails = new CustomUserDetails(user);
        return buildAuthResponse(userDetails, user);
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        try {
            authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
            );
        } catch (AuthenticationException ex) {
            throw new UnauthorizedException("Invalid email or password");
        }

        CustomUserDetails userDetails =
            (CustomUserDetails) userDetailsService.loadUserByUsername(request.getEmail());

        return buildAuthResponse(userDetails, userDetails.getUser());
    }

    @Override
    public AuthResponse refreshToken(String refreshToken) {
        String email = jwtService.extractUsername(refreshToken);
        UserDetails userDetails = userDetailsService.loadUserByUsername(email);

        if (!jwtService.isTokenValid(refreshToken, userDetails)) {
            throw new UnauthorizedException("Refresh token is invalid or expired");
        }

        CustomUserDetails cud = (CustomUserDetails) userDetails;
        return buildAuthResponse(cud, cud.getUser());
    }

    // ─── Private Helper ───────────────────────────────────────────────────────

    private AuthResponse buildAuthResponse(CustomUserDetails userDetails, User user) {
        return AuthResponse.builder()
                .accessToken(jwtService.generateAccessToken(userDetails))
                .refreshToken(jwtService.generateRefreshToken(userDetails))
                .user(UserResponse.from(user))
                .build();
    }
}