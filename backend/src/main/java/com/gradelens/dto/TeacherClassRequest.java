package com.gradelens.dto;

public record TeacherClassRequest(
        String classCode,
        String className,
        String section,
        String term
) {}