package com.gradelens.controller;

import com.gradelens.dto.JoinClassRequest;
import com.gradelens.dto.StudentClassResponse;
import com.gradelens.service.StudentClassService;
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
@RequestMapping("/api/student/classes")
public class StudentClassController {

    private final StudentClassService studentClassService;

    public StudentClassController(StudentClassService studentClassService) {
        this.studentClassService = studentClassService;
    }

    private void requireStudent(Jwt jwt) {
        if (!"STUDENT".equalsIgnoreCase(jwt.getClaimAsString("role"))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Student access required");
        }
    }

    @GetMapping
    public List<StudentClassResponse> getMyClasses(@AuthenticationPrincipal Jwt jwt) {
        requireStudent(jwt);
        return studentClassService.getMyClasses(Long.valueOf(jwt.getSubject()));
    }

    @PostMapping("/join")
    public StudentClassResponse joinClass(
            @AuthenticationPrincipal Jwt jwt,
            @RequestBody JoinClassRequest request) {
        requireStudent(jwt);
        return studentClassService.joinClass(Long.valueOf(jwt.getSubject()), request.joinCode());
    }
}