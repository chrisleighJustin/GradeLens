package com.gradelens.controller;

import com.gradelens.dto.TeacherClassRequest;
import com.gradelens.dto.TeacherClassResponse;
import com.gradelens.service.TeacherClassService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/teacher/classes")
public class TeacherClassController {

    private final TeacherClassService teacherClassService;

    public TeacherClassController(TeacherClassService teacherClassService) {
        this.teacherClassService = teacherClassService;
    }

    private void requireTeacher(Jwt jwt) {
        if (!"TEACHER".equalsIgnoreCase(jwt.getClaimAsString("role"))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Teacher access required");
        }
    }

    @GetMapping
    public List<TeacherClassResponse> getMyClasses(@AuthenticationPrincipal Jwt jwt) {
        requireTeacher(jwt);
        return teacherClassService.getClassesForTeacher(Long.valueOf(jwt.getSubject()));
    }

    @PostMapping
    public TeacherClassResponse createClass(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody TeacherClassRequest request) {
        requireTeacher(jwt);
        return teacherClassService.createClass(Long.valueOf(jwt.getSubject()), request);
    }
}