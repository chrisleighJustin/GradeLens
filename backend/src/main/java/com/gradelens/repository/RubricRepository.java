package com.gradelens.repository;

import com.gradelens.entity.Rubric;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface RubricRepository extends JpaRepository<Rubric, Long> {
    List<Rubric> findByTeacherIdOrderByCreatedAtDesc(Long teacherId);
}