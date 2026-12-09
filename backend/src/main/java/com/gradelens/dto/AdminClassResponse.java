package com.gradelens.dto;

import java.time.LocalDateTime;
import java.util.List;

public record AdminClassResponse(
        Long id,
        String classCode,
        String joinCode,
        String className,
        String section,
        String term,
        Long teacherId,
        String teacherName,
        String teacherEmail,
        String status,
        LocalDateTime createdAt,
        List<EnrolledStudentRow> students
) {
    public record EnrolledStudentRow(
            Long studentId,
            String fullName,
            String email,
            LocalDateTime enrolledAt
    ) {}
}