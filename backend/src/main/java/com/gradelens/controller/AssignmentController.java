package com.gradelens.controller;

import com.gradelens.dto.AssignmentRequest;
import com.gradelens.dto.AssignmentResponse;
import com.gradelens.service.AssignmentService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/assignments")
public class AssignmentController {

    private final AssignmentService assignmentService;

    public AssignmentController(AssignmentService assignmentService) {
        this.assignmentService = assignmentService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public AssignmentResponse create(@AuthenticationPrincipal Jwt jwt,
            @Valid @RequestBody AssignmentRequest request) {
        requireTeacher(jwt);
        return assignmentService.create(Long.valueOf(jwt.getSubject()), request);
    }

    @GetMapping
    public List<AssignmentResponse> findMine(@AuthenticationPrincipal Jwt jwt) {
        requireTeacher(jwt);
        return assignmentService.findMine(Long.valueOf(jwt.getSubject()));
    }

    @PutMapping("/{id}")
    public AssignmentResponse update(@AuthenticationPrincipal Jwt jwt,
            @PathVariable Long id,
            @Valid @RequestBody AssignmentRequest request) {
        requireTeacher(jwt);
        return assignmentService.update(Long.valueOf(jwt.getSubject()), id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        requireTeacher(jwt);
        assignmentService.delete(Long.valueOf(jwt.getSubject()), id);
    }

    // only teachers may use these endpoints
    private void requireTeacher(Jwt jwt) {
        if (!"TEACHER".equalsIgnoreCase(jwt.getClaimAsString("role"))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only teachers can manage assignments");
        }
    }
}