package com.gradelens.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.time.LocalDateTime;

public record AssignmentRequest(
        @NotBlank(message = "Title is required") @Size(max = 150, message = "Title must be at most 150 characters") String title,

        @Size(max = 1000, message = "Description must be at most 1000 characters") String description,

        @NotNull(message = "Choose a rubric") Long rubricId,

        @NotNull(message = "Choose a class") Long classId,

        @NotNull(message = "Due date is required") LocalDateTime dueDate) {
}