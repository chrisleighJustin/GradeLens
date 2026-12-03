package com.gradelens.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record RubricResponse(
        Long id,
        String rubricName,
        String description,
        BigDecimal totalPoints,
        LocalDateTime createdAt,
        List<CriterionResponse> criteria) {}