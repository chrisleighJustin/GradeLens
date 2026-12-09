package com.gradelens.service;

import com.gradelens.dto.StudentClassResponse;
import com.gradelens.entity.ClassEnrollment;
import com.gradelens.entity.SchoolClass;
import com.gradelens.entity.User;
import com.gradelens.repository.ClassEnrollmentRepository;
import com.gradelens.repository.SchoolClassRepository;
import com.gradelens.repository.UserRepository;
import java.util.List;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class StudentClassService {

    private final SchoolClassRepository schoolClassRepository;
    private final ClassEnrollmentRepository classEnrollmentRepository;
    private final UserRepository userRepository;

    public StudentClassService(
            SchoolClassRepository schoolClassRepository,
            ClassEnrollmentRepository classEnrollmentRepository,
            UserRepository userRepository) {
        this.schoolClassRepository = schoolClassRepository;
        this.classEnrollmentRepository = classEnrollmentRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<StudentClassResponse> getMyClasses(Long studentId) {
        return classEnrollmentRepository.findByStudentIdOrderByEnrolledAtDesc(studentId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public StudentClassResponse joinClass(Long studentId, String rawJoinCode) {
        if (rawJoinCode == null || rawJoinCode.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please enter a join code");
        }
        String joinCode = rawJoinCode.trim().toUpperCase();

        SchoolClass sc = schoolClassRepository.findByJoinCode(joinCode)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Invalid join code. Please check it and try again."));

        if (!"ACTIVE".equalsIgnoreCase(sc.getStatus())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This class is no longer accepting students");
        }
        if (classEnrollmentRepository.existsBySchoolClassIdAndStudentId(sc.getId(), studentId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You have already joined this class");
        }

        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));

        ClassEnrollment enrollment = new ClassEnrollment();
        enrollment.setSchoolClass(sc);
        enrollment.setStudent(student);
        try {
            classEnrollmentRepository.save(enrollment);
        } catch (DataIntegrityViolationException e) {
            // two requests raced past the exists-check; the DB unique constraint caught it
            throw new ResponseStatusException(HttpStatus.CONFLICT, "You have already joined this class");
        }

        return toResponse(enrollment);
    }

    private StudentClassResponse toResponse(ClassEnrollment e) {
        SchoolClass sc = e.getSchoolClass();
        User teacher = sc.getTeacher();
        return new StudentClassResponse(
                sc.getId(),
                sc.getClassCode(),
                sc.getClassName(),
                sc.getSection(),
                sc.getTerm(),
                teacher.getFirstName() + " " + teacher.getLastName(),
                e.getEnrolledAt()
        );
    }
}