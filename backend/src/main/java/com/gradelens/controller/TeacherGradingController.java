package com.gradelens.controller;

import com.gradelens.dto.GradeSubmissionRequest;
import com.gradelens.dto.TeacherSubmissionGradeResponse;
import com.gradelens.service.TeacherGradingService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/teacher/grading")
public class TeacherGradingController {

    private final TeacherGradingService teacherGradingService;

    public TeacherGradingController(TeacherGradingService teacherGradingService) {
        this.teacherGradingService = teacherGradingService;
    }

    @GetMapping("/submissions")
    public List<TeacherSubmissionGradeResponse> findSubmissions(@AuthenticationPrincipal Jwt jwt) {
        requireTeacher(jwt);
        return teacherGradingService.findSubmissionsForTeacher(Long.valueOf(jwt.getSubject()));
    }

    @PostMapping("/submissions/{submissionId}")
    public TeacherSubmissionGradeResponse gradeSubmission(
            @AuthenticationPrincipal Jwt jwt,
            @PathVariable Long submissionId,
            @Valid @RequestBody GradeSubmissionRequest request) {
        requireTeacher(jwt);
        return teacherGradingService.gradeSubmission(Long.valueOf(jwt.getSubject()), submissionId, request);
    }

    private void requireTeacher(Jwt jwt) {
        if (!"TEACHER".equalsIgnoreCase(jwt.getClaimAsString("role"))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only teachers can grade submissions");
        }
    }
}