package com.gradelens.dto;

import java.time.LocalDateTime;

public record TeacherClassResponse(
        Long id,
        String classCode,
        String joinCode,
        String className,
        String section,
        String term,
        String status,
        long studentCount,
        LocalDateTime createdAt
) {}