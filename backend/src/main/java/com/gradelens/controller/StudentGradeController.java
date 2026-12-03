package com.gradelens.controller;

import com.gradelens.dto.StudentGradeResponse;
import com.gradelens.service.StudentGradeService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/student/grades")
public class StudentGradeController {

    private final StudentGradeService studentGradeService;

    public StudentGradeController(StudentGradeService studentGradeService) {
        this.studentGradeService = studentGradeService;
    }

    @GetMapping
    public List<StudentGradeResponse> findMyGrades(@AuthenticationPrincipal Jwt jwt) {
        if (!"STUDENT".equalsIgnoreCase(jwt.getClaimAsString("role"))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only students can view their grades");
        }
        return studentGradeService.findReleasedGradesForStudent(Long.valueOf(jwt.getSubject()));
    }
}