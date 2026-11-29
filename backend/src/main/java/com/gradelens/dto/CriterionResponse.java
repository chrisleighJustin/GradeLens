package com.gradelens.dto;

import java.math.BigDecimal;

public record CriterionResponse(
        Long id,
        String criterionName,
        String description,
        BigDecimal maxPoints) {}