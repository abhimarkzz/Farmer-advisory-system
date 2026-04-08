package com.farmeradvisory.service;

import com.farmeradvisory.dto.response.UserResponse;
import com.farmeradvisory.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface UserService {
    UserResponse getCurrentUser(String email);
    UserResponse getUserById(Long id);
    Page<UserResponse> getAllUsers(Pageable pageable);
    UserResponse updateStatus(Long id, User.UserStatus status);
}