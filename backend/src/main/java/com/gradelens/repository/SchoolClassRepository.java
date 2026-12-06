package com.gradelens.repository;

import com.gradelens.entity.SchoolClass;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SchoolClassRepository extends JpaRepository<SchoolClass, Long> {
    List<SchoolClass> findAllByOrderByCreatedAtDesc();

    boolean existsByJoinCode(String joinCode);

    List<SchoolClass> findByJoinCodeIsNull();

    List<SchoolClass> findByTeacherIdOrderByCreatedAtDesc(Long teacherId);
}   