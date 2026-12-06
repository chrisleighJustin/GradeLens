package com.gradelens.service;

import com.gradelens.dto.TeacherClassRequest;
import com.gradelens.dto.TeacherClassResponse;
import com.gradelens.entity.SchoolClass;
import com.gradelens.entity.User;
import com.gradelens.repository.ClassEnrollmentRepository;
import com.gradelens.repository.SchoolClassRepository;
import com.gradelens.repository.UserRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TeacherClassService {

    private final SchoolClassRepository schoolClassRepository;
    private final ClassEnrollmentRepository classEnrollmentRepository;
    private final UserRepository userRepository;
    private final JoinCodeGenerator joinCodeGenerator;

    public TeacherClassService(
            SchoolClassRepository schoolClassRepository,
            ClassEnrollmentRepository classEnrollmentRepository,
            UserRepository userRepository,
            JoinCodeGenerator joinCodeGenerator) {
        this.schoolClassRepository = schoolClassRepository;
        this.classEnrollmentRepository = classEnrollmentRepository;
        this.userRepository = userRepository;
        this.joinCodeGenerator = joinCodeGenerator;
    }

    @Transactional(readOnly = true)
    public List<TeacherClassResponse> getClassesForTeacher(Long teacherId) {
        return schoolClassRepository.findByTeacherIdOrderByCreatedAtDesc(teacherId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public TeacherClassResponse createClass(Long teacherId, TeacherClassRequest req) {
        if (req.classCode() == null || req.classCode().isBlank()
                || req.className() == null || req.className().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Class code and name are required");
        }

        User teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Teacher not found"));

        SchoolClass sc = new SchoolClass();
        sc.setClassCode(req.classCode().trim().toUpperCase());
        sc.setJoinCode(joinCodeGenerator.generateUnique());
        sc.setClassName(req.className().trim());
        sc.setSection(req.section() == null || req.section().isBlank() ? "Section A" : req.section().trim());
        sc.setTerm(req.term() == null || req.term().isBlank() ? "AY 2026-2027 · 1st Sem" : req.term().trim());
        sc.setTeacher(teacher);
        sc.setStatus("ACTIVE");

        return toResponse(schoolClassRepository.save(sc));
    }

    private TeacherClassResponse toResponse(SchoolClass sc) {
        return new TeacherClassResponse(
                sc.getId(),
                sc.getClassCode(),
                sc.getJoinCode(),
                sc.getClassName(),
                sc.getSection(),
                sc.getTerm(),
                sc.getStatus(),
                classEnrollmentRepository.countBySchoolClassId(sc.getId()),
                sc.getCreatedAt()
        );
    }
}