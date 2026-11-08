package com.gradelens.dto;

public record AuthResponse(String token, UserResponse user) {}