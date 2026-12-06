package com.gradelens.dto;

import com.gradelens.entity.AssignmentStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

// what a student sees for one assignment, including their own submission (null if none yet)
public record StudentAssignmentResponse(
        Long id,
        String title,
        String description,
        LocalDateTime dueDate,
        AssignmentStatus status,
        String rubricName,
        BigDecimal totalPoints,
        List<CriterionResponse> criteria,
        SubmissionResponse submission,
        String classCode,
        String className) {
}