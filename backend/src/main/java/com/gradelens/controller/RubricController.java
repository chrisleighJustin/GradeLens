package com.gradelens.controller;

import com.gradelens.dto.RubricRequest;
import com.gradelens.dto.RubricResponse;
import com.gradelens.service.RubricService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;

@RestController
@RequestMapping("/api/rubrics")
public class RubricController {

    private final RubricService rubricService;

    public RubricController(RubricService rubricService) {
        this.rubricService = rubricService;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public RubricResponse create(@AuthenticationPrincipal Jwt jwt,
                                 @Valid @RequestBody RubricRequest request) {
        requireTeacher(jwt);
        return rubricService.create(Long.valueOf(jwt.getSubject()), request);
    }

    @GetMapping
    public List<RubricResponse> findMine(@AuthenticationPrincipal Jwt jwt) {
        requireTeacher(jwt);
        return rubricService.findMine(Long.valueOf(jwt.getSubject()));
    }

        @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        requireTeacher(jwt);
        rubricService.delete(Long.valueOf(jwt.getSubject()), id);
    }

        @PutMapping("/{id}")
    public RubricResponse update(@AuthenticationPrincipal Jwt jwt,
                                 @PathVariable Long id,
                                 @Valid @RequestBody RubricRequest request) {
        requireTeacher(jwt);
        return rubricService.update(Long.valueOf(jwt.getSubject()), id, request);
    }

    // only teachers may use these endpoints
    private void requireTeacher(Jwt jwt) {
        if (!"TEACHER".equalsIgnoreCase(jwt.getClaimAsString("role"))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only teachers can manage rubrics");
        }
    }
}