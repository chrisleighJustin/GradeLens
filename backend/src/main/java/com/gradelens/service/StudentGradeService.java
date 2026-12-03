package com.gradelens.service;

import com.gradelens.dto.StudentGradeResponse;
import com.gradelens.entity.Assignment;
import com.gradelens.entity.Grade;
import com.gradelens.entity.GradeStatus;
import com.gradelens.entity.Submission;
import com.gradelens.repository.GradeRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class StudentGradeService {

    private final GradeRepository gradeRepository;

    public StudentGradeService(GradeRepository gradeRepository) {
        this.gradeRepository = gradeRepository;
    }

    @Transactional(readOnly = true)
    public List<StudentGradeResponse> findReleasedGradesForStudent(Long studentId) {
        return gradeRepository
                .findBySubmissionStudentIdAndStatusOrderByGradedAtDesc(studentId, GradeStatus.RELEASED)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    private StudentGradeResponse toResponse(Grade grade) {
        Submission sub = grade.getSubmission();
        Assignment assignment = sub.getAssignment();
        String teacherName = grade.getGradedBy().getFirstName() + " " + grade.getGradedBy().getLastName();

        List<StudentGradeResponse.CriterionFeedbackItem> breakdown = grade.getCriterionScores().stream()
                .map(cs -> new StudentGradeResponse.CriterionFeedbackItem(
                        cs.getCriterion().getId(),
                        cs.getCriterion().getCriterionName(),
                        cs.getCriterion().getDescription(),
                        cs.getScore(),
                        cs.getCriterion().getMaxPoints(),
                        cs.getComment()
                ))
                .toList();

        return new StudentGradeResponse(
                grade.getId(),
                sub.getId(),
                assignment.getId(),
                assignment.getTitle(),
                assignment.getRubric().getRubricName(),
                teacherName,
                grade.getTotalScore(),
                grade.getMaxScore(),
                grade.getOverallFeedback(),
                sub.getSubmittedAt(),
                grade.getGradedAt(),
                breakdown
        );
    }
}