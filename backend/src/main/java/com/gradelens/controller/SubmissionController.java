package com.gradelens.controller;

import com.gradelens.dto.StudentAssignmentResponse;
import com.gradelens.dto.SubmissionResponse;
import com.gradelens.service.SubmissionService;
import java.nio.charset.StandardCharsets;
import java.util.List;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api")
public class SubmissionController {

    private final SubmissionService submissionService;

    public SubmissionController(SubmissionService submissionService) {
        this.submissionService = submissionService;
    }

    // the student's assignment list, with their own submission attached to each one
    @GetMapping("/student/assignments")
    public List<StudentAssignmentResponse> findAssignments(@AuthenticationPrincipal Jwt jwt) {
        requireStudent(jwt);
        return submissionService.findAssignmentsForStudent(userId(jwt));
    }

    // submit, or resubmit before the deadline (multipart: answerText + optional
    // file)
    @PostMapping(path = "/student/assignments/{assignmentId}/submission", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public SubmissionResponse submit(@AuthenticationPrincipal Jwt jwt,
            @PathVariable Long assignmentId,
            @RequestParam(value = "answerText", required = false) String answerText,
            @RequestParam(value = "file", required = false) MultipartFile file,
            @RequestParam(value = "removeFile", defaultValue = "false") boolean removeFile) {
        requireStudent(jwt);
        return submissionService.submit(userId(jwt), assignmentId, answerText, file, removeFile);
    }

    // download a submitted file (the student who owns it, or the assignment's
    // teacher)
    @GetMapping("/submissions/{id}/file")
    public ResponseEntity<Resource> downloadFile(@AuthenticationPrincipal Jwt jwt, @PathVariable Long id) {
        SubmissionService.FileDownload download = submissionService.loadFile(
                userId(jwt), jwt.getClaimAsString("role"), id);

        MediaType type = MediaTypeFactory.getMediaType(download.resource())
                .orElse(MediaType.APPLICATION_OCTET_STREAM);
        return ResponseEntity.ok()
                .contentType(type)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        ContentDisposition.attachment()
                                .filename(download.fileName(), StandardCharsets.UTF_8)
                                .build().toString())
                .body(download.resource());
    }

    private Long userId(Jwt jwt) {
        return Long.valueOf(jwt.getSubject());
    }

    // only students may use the submit endpoints
    private void requireStudent(Jwt jwt) {
        if (!"STUDENT".equalsIgnoreCase(jwt.getClaimAsString("role"))) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Only students can submit work");
        }
    }
}