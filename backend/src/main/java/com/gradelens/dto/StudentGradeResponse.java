package com.gradelens.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record StudentGradeResponse(
        Long gradeId,
        Long submissionId,
        Long assignmentId,
        String assignmentTitle,
        String rubricName,
        String teacherName,
        BigDecimal totalScore,
        BigDecimal maxScore,
        String overallFeedback,
        LocalDateTime submittedAt,
        LocalDateTime gradedAt,
        List<CriterionFeedbackItem> breakdown
) {
    public record CriterionFeedbackItem(
            Long criterionId,
            String criterionName,
            String criterionDescription,
            BigDecimal score,
            BigDecimal maxPoints,
            String comment
    ) {}
}