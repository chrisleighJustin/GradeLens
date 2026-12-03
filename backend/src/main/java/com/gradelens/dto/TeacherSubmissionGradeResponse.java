package com.gradelens.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record TeacherSubmissionGradeResponse(
        Long submissionId,
        Long assignmentId,
        String assignmentTitle,
        String rubricName,
        Long studentId,
        String studentName,
        String studentEmail,
        String answerText,
        String originalFileName,
        LocalDateTime submittedAt,
        String submissionStatus,
        Long gradeId,
        String gradeStatus,
        BigDecimal totalScore,
        BigDecimal maxScore,
        String overallFeedback,
        LocalDateTime gradedAt,
        List<CriterionRow> criteria
) {
    public record CriterionRow(
            Long criterionId,
            String criterionName,
            String description,
            BigDecimal maxPoints,
            BigDecimal score,
            String comment
    ) {}
}