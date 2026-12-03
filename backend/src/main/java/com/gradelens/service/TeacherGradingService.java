package com.gradelens.service;

import com.gradelens.dto.GradeSubmissionRequest;
import com.gradelens.dto.TeacherSubmissionGradeResponse;
import com.gradelens.entity.Assignment;
import com.gradelens.entity.CriterionScore;
import com.gradelens.entity.Grade;
import com.gradelens.entity.GradeStatus;
import com.gradelens.entity.NotificationType;
import com.gradelens.entity.RubricCriterion;
import com.gradelens.entity.Submission;
import com.gradelens.entity.SubmissionStatus;
import com.gradelens.entity.User;
import com.gradelens.repository.GradeRepository;
import com.gradelens.repository.SubmissionRepository;
import com.gradelens.repository.UserRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TeacherGradingService {

    private final SubmissionRepository submissionRepository;
    private final GradeRepository gradeRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public TeacherGradingService(
            SubmissionRepository submissionRepository,
            GradeRepository gradeRepository,
            UserRepository userRepository,
            NotificationService notificationService) {
        this.submissionRepository = submissionRepository;
        this.gradeRepository = gradeRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public List<TeacherSubmissionGradeResponse> findSubmissionsForTeacher(Long teacherId) {
        return submissionRepository.findByAssignmentTeacherIdOrderBySubmittedAtDesc(teacherId)
                .stream()
                .map(sub -> toResponse(sub, gradeRepository.findBySubmissionId(sub.getId()).orElse(null)))
                .toList();
    }

    @Transactional
    public TeacherSubmissionGradeResponse gradeSubmission(
            Long teacherId, Long submissionId, GradeSubmissionRequest request) {
        User teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Teacher not found"));

        Submission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Submission not found"));

        Assignment assignment = submission.getAssignment();
        if (!assignment.getTeacher().getId().equals(teacherId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only grade your own assignments");
        }

        Map<Long, RubricCriterion> criteriaById = assignment.getRubric().getCriteria().stream()
                .collect(Collectors.toMap(RubricCriterion::getId, Function.identity()));

        if (request.scores().size() != criteriaById.size()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Scores must be provided for all rubric criteria");
        }

        Grade grade = gradeRepository.findBySubmissionId(submissionId).orElseGet(Grade::new);
        boolean wasAlreadyReleased = grade.getStatus() == GradeStatus.RELEASED;

        grade.setSubmission(submission);
        grade.setGradedBy(teacher);
        grade.setOverallFeedback(
                request.overallFeedback() != null && !request.overallFeedback().isBlank()
                        ? request.overallFeedback().trim()
                        : null
        );
        grade.setGradedAt(LocalDateTime.now());
        grade.setStatus(request.release() ? GradeStatus.RELEASED : GradeStatus.DRAFT);

        grade.getCriterionScores().clear();

        BigDecimal totalScore = BigDecimal.ZERO;
        BigDecimal maxScore = BigDecimal.ZERO;

        for (GradeSubmissionRequest.CriterionScoreInput input : request.scores()) {
            RubricCriterion criterion = criteriaById.get(input.criterionId());
            if (criterion == null) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid criterion ID: " + input.criterionId());
            }
            if (input.score().compareTo(criterion.getMaxPoints()) > 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Score for '" + criterion.getCriterionName() + "' cannot exceed " + criterion.getMaxPoints()
                );
            }

            CriterionScore cs = new CriterionScore();
            cs.setCriterion(criterion);
            cs.setScore(input.score());
            cs.setComment(
                    input.comment() != null && !input.comment().isBlank()
                            ? input.comment().trim()
                            : null
            );
            grade.addCriterionScore(cs);

            totalScore = totalScore.add(input.score());
            maxScore = maxScore.add(criterion.getMaxPoints());
        }

        grade.setTotalScore(totalScore);
        grade.setMaxScore(maxScore);

        if (request.release()) {
            submission.setStatus(SubmissionStatus.GRADED);
            submissionRepository.save(submission);
        }

        Grade savedGrade = gradeRepository.save(grade);

        if (request.release() && !wasAlreadyReleased) {
            notificationService.send(
                    submission.getStudent().getId(),
                    "Grade released",
                    "Your grade for \"" + assignment.getTitle() + "\" (" + totalScore + " / " + maxScore + ") is now available.",
                    NotificationType.GRADE_RELEASED
            );
        }

        return toResponse(submission, savedGrade);
    }

    private TeacherSubmissionGradeResponse toResponse(Submission sub, Grade grade) {
        Assignment assignment = sub.getAssignment();
        User student = sub.getStudent();

        Map<Long, CriterionScore> savedScores = grade == null
                ? Map.of()
                : grade.getCriterionScores().stream()
                        .collect(Collectors.toMap(cs -> cs.getCriterion().getId(), Function.identity()));

        BigDecimal maxScore = BigDecimal.ZERO;
        List<TeacherSubmissionGradeResponse.CriterionRow> rows = new java.util.ArrayList<>();

        for (RubricCriterion c : assignment.getRubric().getCriteria()) {
            maxScore = maxScore.add(c.getMaxPoints());
            CriterionScore existing = savedScores.get(c.getId());
            rows.add(new TeacherSubmissionGradeResponse.CriterionRow(
                    c.getId(),
                    c.getCriterionName(),
                    c.getDescription(),
                    c.getMaxPoints(),
                    existing != null ? existing.getScore() : null,
                    existing != null ? existing.getComment() : ""
            ));
        }

        return new TeacherSubmissionGradeResponse(
                sub.getId(),
                assignment.getId(),
                assignment.getTitle(),
                assignment.getRubric().getRubricName(),
                student.getId(),
                student.getFirstName() + " " + student.getLastName(),
                student.getEmail(),
                sub.getAnswerText(),
                sub.getOriginalFileName(),
                sub.getSubmittedAt(),
                sub.getStatus().name(),
                grade != null ? grade.getId() : null,
                grade != null ? grade.getStatus().name() : "UNGRADED",
                grade != null ? grade.getTotalScore() : null,
                grade != null ? grade.getMaxScore() : maxScore,
                grade != null ? grade.getOverallFeedback() : "",
                grade != null ? grade.getGradedAt() : null,
                rows
        );
    }
}