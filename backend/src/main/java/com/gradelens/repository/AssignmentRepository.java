package com.gradelens.repository;

import com.gradelens.entity.Assignment;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    List<Assignment> findByTeacherIdOrderByCreatedAtDesc(Long teacherId);

    boolean existsByRubricId(Long rubricId);

    List<Assignment> findAllByOrderByDueDateAsc();
}