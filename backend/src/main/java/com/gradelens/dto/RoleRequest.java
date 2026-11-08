package com.gradelens.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RoleRequest(
        @NotBlank(message = "Role name is required")
        @Size(max = 30, message = "Role name must be at most 30 characters")
        String roleName) {}