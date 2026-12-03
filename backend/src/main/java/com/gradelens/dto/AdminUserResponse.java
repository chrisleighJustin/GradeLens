package com.gradelens.dto;

import java.time.LocalDateTime;

public record AdminUserResponse(
        Long id,
        String firstName,
        String lastName,
        String fullName,
        String email,
        String role,
        String accountStatus,
        LocalDateTime createdAt
) {}