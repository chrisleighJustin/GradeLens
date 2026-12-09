package com.gradelens.service;

import com.gradelens.dto.CriterionResponse;
import com.gradelens.dto.StudentAssignmentResponse;
import com.gradelens.dto.SubmissionResponse;
import com.gradelens.entity.Assignment;
import com.gradelens.entity.AssignmentStatus;
import com.gradelens.entity.Rubric;
import com.gradelens.entity.RubricCriterion;
import com.gradelens.entity.SchoolClass;
import com.gradelens.entity.Submission;
import com.gradelens.entity.SubmissionStatus;
import com.gradelens.entity.User;
import com.gradelens.repository.AssignmentRepository;
import com.gradelens.repository.ClassEnrollmentRepository;
import com.gradelens.repository.SubmissionRepository;
import com.gradelens.repository.UserRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SubmissionService {

    private static final int MAX_ANSWER_LENGTH = 5000;

    public record FileDownload(Resource resource, String fileName) {
    }

    private final SubmissionRepository submissionRepository;
    private final AssignmentRepository assignmentRepository;
    private final UserRepository userRepository;
    private final FileStorageService fileStorage;
    private final ClassEnrollmentRepository classEnrollmentRepository;

    public SubmissionService(SubmissionRepository submissionRepository,
            AssignmentRepository assignmentRepository,
            UserRepository userRepository,
            FileStorageService fileStorage,
            ClassEnrollmentRepository classEnrollmentRepository) {
        this.submissionRepository = submissionRepository;
        this.assignmentRepository = assignmentRepository;
        this.userRepository = userRepository;
        this.fileStorage = fileStorage;
        this.classEnrollmentRepository = classEnrollmentRepository;
    }

    // assignments from the classes this student has joined, each with their own submission (if any)
    @Transactional(readOnly = true)
    public List<StudentAssignmentResponse> findAssignmentsForStudent(Long studentId) {
        Map<Long, Submission> mine = new HashMap<>();
        for (Submission s : submissionRepository.findByStudentId(studentId)) {
            mine.put(s.getAssignment().getId(), s);
        }
        return assignmentRepository.findVisibleToStudent(studentId).stream()
                .map(a -> toStudentResponse(a, mine.get(a.getId())))
                .toList();
    }

    // first submission and resubmission both come through here
    @Transactional
    public SubmissionResponse submit(Long studentId, Long assignmentId, String answerText,
            MultipartFile file, boolean removeFile) {
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assignment not found"));

        // a student can only submit to assignments from classes they have joined
        SchoolClass assignmentClass = assignment.getSchoolClass();
        if (assignmentClass == null || !classEnrollmentRepository
                .existsBySchoolClassIdAndStudentId(assignmentClass.getId(), studentId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN,
                    "You are not enrolled in this assignment's class");
        }

        if (assignment.getStatus() != AssignmentStatus.OPEN) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This assignment is closed");
        }
        if (LocalDateTime.now().isAfter(assignment.getDueDate())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "The deadline for this assignment has passed");
        }

        Submission submission = submissionRepository
                .findByAssignmentIdAndStudentId(assignmentId, studentId)
                .orElseGet(Submission::new);
        if (submission.getStatus() == SubmissionStatus.GRADED) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This submission has already been graded and can't be changed");
        }

        String text = answerText == null || answerText.isBlank() ? null : answerText.trim();
        if (text != null && text.length() > MAX_ANSWER_LENGTH) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Your answer must be at most " + MAX_ANSWER_LENGTH + " characters");
        }

        boolean hasNewFile = file != null && !file.isEmpty();
        boolean keepsOldFile = !hasNewFile && !removeFile && submission.getFileUri() != null;
        if (text == null && !hasNewFile && !keepsOldFile) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Write an answer or attach a file");
        }

        String oldFile = submission.getFileUri();
        if (hasNewFile) {
            FileStorageService.StoredFile stored = fileStorage.store(file);
            submission.setFileUri(stored.storedName());
            submission.setOriginalFileName(stored.originalName());
        } else if (removeFile) {
            submission.setFileUri(null);
            submission.setOriginalFileName(null);
        }

        submission.setAssignment(assignment);
        submission.setStudent(student);
        submission.setAnswerText(text);
        submission.setSubmittedAt(LocalDateTime.now());
        submission.setStatus(SubmissionStatus.SUBMITTED);
        Submission saved = submissionRepository.save(submission);

        // the old file is no longer referenced, so remove it from disk
        if (oldFile != null && (hasNewFile || removeFile)) {
            fileStorage.delete(oldFile);
        }
        return toResponse(saved);
    }

    // a file can be opened by the student who uploaded it or by the teacher who
    // owns the assignment
    @Transactional(readOnly = true)
    public FileDownload loadFile(Long userId, String role, Long submissionId) {
        Submission s = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Submission not found"));

        boolean isOwnerStudent = "STUDENT".equalsIgnoreCase(role) && s.getStudent().getId().equals(userId);
        boolean isAssignmentTeacher = "TEACHER".equalsIgnoreCase(role)
                && s.getAssignment().getTeacher().getId().equals(userId);
        if (!isOwnerStudent && !isAssignmentTeacher) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can't open this file");
        }
        if (s.getFileUri() == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "This submission has no file");
        }
        return new FileDownload(fileStorage.load(s.getFileUri()), s.getOriginalFileName());
    }

    private StudentAssignmentResponse toStudentResponse(Assignment a, Submission s) {
        Rubric rubric = a.getRubric();
        SchoolClass sc = a.getSchoolClass();
        List<CriterionResponse> criteria = rubric.getCriteria().stream()
                .map(c -> new CriterionResponse(c.getId(), c.getCriterionName(), c.getDescription(), c.getMaxPoints()))
                .toList();
        BigDecimal total = rubric.getCriteria().stream()
                .map(RubricCriterion::getMaxPoints)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return new StudentAssignmentResponse(a.getId(), a.getTitle(), a.getDescription(),
                a.getDueDate(), a.getStatus(), rubric.getRubricName(), total, criteria,
                s == null ? null : toResponse(s),
                sc == null ? null : sc.getClassCode(),
                sc == null ? null : sc.getClassName());
    }

    private SubmissionResponse toResponse(Submission s) {
        return new SubmissionResponse(s.getId(), s.getAssignment().getId(), s.getAnswerText(),
                s.getOriginalFileName(), s.getFileUri() != null, s.getSubmittedAt(), s.getStatus());
    }
}