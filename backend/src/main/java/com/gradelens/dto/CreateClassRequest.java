package com.gradelens.dto;

public record CreateClassRequest(
        String classCode,
        String className,
        String section,
        String term,
        Long teacherId
) {}