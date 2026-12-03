package com.gradelens.controller;

import com.gradelens.dto.TeacherStudentResponse;
import com.gradelens.service.TeacherStudentService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/teacher/students")
public class TeacherStudentController {

    private final TeacherStudentService teacherStudentService;

    public TeacherStudentController(TeacherStudentService teacherStudentService) {
        this.teacherStudentService = teacherStudentService;
    }

    @GetMapping
    public List<TeacherStudentResponse> getStudents(@AuthenticationPrincipal Jwt jwt) {
        if (!"TEACHER".equalsIgnoreCase(jwt.getClaimAsString("role"))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only teachers can view students");
        }
        return teacherStudentService.getStudentsForTeacher(Long.valueOf(jwt.getSubject()));
    }
}