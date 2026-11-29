package com.gradelens.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;

public record RubricRequest(
        @NotBlank(message = "Rubric name is required")
        @Size(max = 100, message = "Rubric name must be at most 100 characters")
        String rubricName,

        @Size(max = 500, message = "Description must be at most 500 characters")
        String description,

        @NotEmpty(message = "Add at least one criterion")
        @Valid
        List<CriterionRequest> criteria) {}