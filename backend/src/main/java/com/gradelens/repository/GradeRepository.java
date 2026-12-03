package com.gradelens.repository;

import com.gradelens.entity.Grade;
import com.gradelens.entity.GradeStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GradeRepository extends JpaRepository<Grade, Long> {
    List<Grade> findBySubmissionStudentIdAndStatusOrderByGradedAtDesc(Long studentId, GradeStatus status);
    Optional<Grade> findBySubmissionId(Long submissionId);
}