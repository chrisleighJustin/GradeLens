package com.gradelens.controller;

import com.gradelens.dto.AdminClassResponse;
import com.gradelens.dto.AdminOverviewResponse;
import com.gradelens.dto.AdminReportResponse;
import com.gradelens.dto.AdminUserResponse;
import com.gradelens.dto.CreateClassRequest;
import com.gradelens.dto.UpdateUserAdminRequest;
import com.gradelens.service.AdminService;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    private void requireAdmin(Jwt jwt) {
        if (!"ADMIN".equalsIgnoreCase(jwt.getClaimAsString("role"))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Administrator access required");
        }
    }

    @GetMapping("/overview")
    public AdminOverviewResponse getOverview(@AuthenticationPrincipal Jwt jwt) {
        requireAdmin(jwt);
        return adminService.getOverview();
    }

    @GetMapping("/users")
    public List<AdminUserResponse> getUsers(@AuthenticationPrincipal Jwt jwt) {
        requireAdmin(jwt);
        return adminService.getAllUsers();
    }

    @PatchMapping("/users/{userId}")
    public AdminUserResponse updateUser(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long userId,
            @RequestBody UpdateUserAdminRequest request) {
        requireAdmin(jwt);
        return adminService.updateUser(Long.valueOf(jwt.getSubject()), userId, request);
    }

    @GetMapping("/classes")
    public List<AdminClassResponse> getClasses(@AuthenticationPrincipal Jwt jwt) {
        requireAdmin(jwt);
        return adminService.getAllClasses();
    }

    @PostMapping("/classes")
    public AdminClassResponse createClass(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody CreateClassRequest request) {
        requireAdmin(jwt);
        return adminService.createClass(request);
    }

    @PatchMapping("/classes/{classId}/status")
    public AdminClassResponse toggleClassStatus(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long classId) {
        requireAdmin(jwt);
        return adminService.toggleClassStatus(classId);
    }

    @PostMapping("/classes/{classId}/enroll/{studentId}")
    public AdminClassResponse enrollStudent(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long classId,
            @PathVariable Long studentId) {
        requireAdmin(jwt);
        return adminService.enrollStudent(classId, studentId);
    }

    @DeleteMapping("/classes/{classId}/enroll/{studentId}")
    public AdminClassResponse removeEnrollment(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long classId,
            @PathVariable Long studentId) {
        requireAdmin(jwt);
        return adminService.removeEnrollment(classId, studentId);
    }

    @GetMapping("/reports")
    public AdminReportResponse getReports(@AuthenticationPrincipal Jwt jwt) {
        requireAdmin(jwt);
        return adminService.getReports();
    }

    @GetMapping("/settings")
    public Map<String, String> getSettings(@AuthenticationPrincipal Jwt jwt) {
        requireAdmin(jwt);
        return adminService.getSettings();
    }

    @PutMapping("/settings")
    public Map<String, String> updateSettings(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody Map<String, String> settings) {
        requireAdmin(jwt);
        return adminService.updateSettings(settings);
    }
}