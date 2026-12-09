package com.gradelens.repository;

import com.gradelens.entity.ClassEnrollment;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClassEnrollmentRepository extends JpaRepository<ClassEnrollment, Long> {
    List<ClassEnrollment> findBySchoolClassId(Long classId);
    boolean existsBySchoolClassIdAndStudentId(Long classId, Long studentId);
    Optional<ClassEnrollment> findBySchoolClassIdAndStudentId(Long classId, Long studentId);

    long countBySchoolClassId(Long classId);

    List<ClassEnrollment> findByStudentIdOrderByEnrolledAtDesc(Long studentId);
    List<ClassEnrollment> findBySchoolClassTeacherId(Long teacherId);
}