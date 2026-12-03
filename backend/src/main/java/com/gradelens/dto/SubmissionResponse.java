package com.gradelens.dto;

import com.gradelens.entity.SubmissionStatus;
import java.time.LocalDateTime;

public record SubmissionResponse(
        Long id,
        Long assignmentId,
        String answerText,
        String fileName,
        boolean hasFile,
        LocalDateTime submittedAt,
        SubmissionStatus status) {
}