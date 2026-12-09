package com.gradelens.dto;

public record ForgotPasswordResponse(
        String message,
        String resetCode,
        int expiresInMinutes) {}