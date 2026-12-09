package com.gradelens.repository;

import com.gradelens.entity.Assignment;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AssignmentRepository extends JpaRepository<Assignment, Long> {
    List<Assignment> findByTeacherIdOrderByCreatedAtDesc(Long teacherId);

    boolean existsByRubricId(Long rubricId);

    List<Assignment> findAllByOrderByDueDateAsc();

    @Query("""
        select a from Assignment a
        where a.schoolClass.id in (
            select e.schoolClass.id from ClassEnrollment e
            where e.student.id = :studentId)
        order by a.dueDate asc
        """)
    List<Assignment> findVisibleToStudent(@Param("studentId") Long studentId);
}