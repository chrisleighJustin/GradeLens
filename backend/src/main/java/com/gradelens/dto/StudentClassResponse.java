package com.gradelens.dto;

import java.time.LocalDateTime;

public record StudentClassResponse(
        Long id,
        String classCode,
        String className,
        String section,
        String term,
        String teacherName,
        LocalDateTime enrolledAt
) {}