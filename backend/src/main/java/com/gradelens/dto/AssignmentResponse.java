package com.gradelens.dto;

import com.gradelens.entity.AssignmentStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record AssignmentResponse(
        Long id,
        String title,
        String description,
        LocalDateTime dueDate,
        AssignmentStatus status,
        LocalDateTime createdAt,
        Long rubricId,
        String rubricName,
        BigDecimal totalPoints,
        Long classId,
        String classCode,
        String className) {
}