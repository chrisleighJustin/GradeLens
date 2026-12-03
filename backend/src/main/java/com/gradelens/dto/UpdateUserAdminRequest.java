package com.gradelens.dto;

public record UpdateUserAdminRequest(
        String role,
        String accountStatus
) {}