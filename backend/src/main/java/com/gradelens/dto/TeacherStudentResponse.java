package com.gradelens.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record TeacherStudentResponse(
        Long studentId,
        String fullName,
        String email,
        String accountStatus,
        int submittedCount,
        int totalAssignments,
        int gradedCount,
        BigDecimal averagePercentage,
        LocalDateTime lastSubmittedAt,
        List<StudentAssignmentRow> assignments
) {
    public record StudentAssignmentRow(
            Long assignmentId,
            String assignmentTitle,
            String submissionStatus,
            String gradeStatus,
            BigDecimal totalScore,
            BigDecimal maxScore
    ) {}
}