package com.gradelens.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.util.List;

public record GradeSubmissionRequest(
        @Size(max = 1500)
        String overallFeedback,

        boolean release,

        @NotEmpty(message = "At least one criterion score is required")
        @Valid
        List<CriterionScoreInput> scores
) {
    public record CriterionScoreInput(
            @NotNull(message = "Criterion ID is required")
            Long criterionId,

            @NotNull(message = "Score is required")
            @DecimalMin(value = "0.00", message = "Score cannot be negative")
            BigDecimal score,

            @Size(max = 1000)
            String comment
    ) {}
}