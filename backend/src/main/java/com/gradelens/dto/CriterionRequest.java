package com.gradelens.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record CriterionRequest(
        @NotBlank(message = "Criterion name is required")
        @Size(max = 100, message = "Criterion name must be at most 100 characters")
        String criterionName,

        @Size(max = 255, message = "Criterion description must be at most 255 characters")
        String description,

        @NotNull(message = "Points are required")
        @DecimalMin(value = "0.01", message = "Points must be greater than 0")
        @Digits(integer = 4, fraction = 2, message = "Points are too large")
        BigDecimal maxPoints) {}