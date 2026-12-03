package com.gradelens.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public record AdminReportResponse(
        long totalClasses,
        long activeClasses,
        long totalEnrollments,
        long totalAssignments,
        long totalSubmissions,
        long releasedGrades,
        BigDecimal systemAveragePercentage,
        List<AssignmentReportRow> assignments,
        List<TeacherReportRow> teachers
) {
    public record AssignmentReportRow(
            Long assignmentId,
            String title,
            String teacherName,
            String status,
            LocalDateTime dueDate,
            int submissionCount,
            int gradedCount,
            BigDecimal averagePercentage
    ) {}

    public record TeacherReportRow(
            Long teacherId,
            String teacherName,
            String email,
            int rubricCount,
            int assignmentCount,
            int gradedSubmissionsCount
    ) {}
}