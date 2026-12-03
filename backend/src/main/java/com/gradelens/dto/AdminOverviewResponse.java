package com.gradelens.dto;

import java.time.LocalDateTime;
import java.util.List;

public record AdminOverviewResponse(
        long totalUsers,
        long activeUsers,
        long adminCount,
        long teacherCount,
        long studentCount,
        long totalRubrics,
        long totalAssignments,
        long totalSubmissions,
        long releasedGrades,
        List<RecentUserRow> recentUsers
) {
    public record RecentUserRow(
            Long id,
            String fullName,
            String email,
            String role,
            String accountStatus,
            LocalDateTime createdAt
    ) {}
}