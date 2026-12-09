package com.gradelens.service;

import com.gradelens.dto.AssignmentRequest;
import com.gradelens.dto.AssignmentResponse;
import com.gradelens.entity.Assignment;
import com.gradelens.entity.AssignmentStatus;
import com.gradelens.entity.Rubric;
import com.gradelens.entity.RubricCriterion;
import com.gradelens.entity.SchoolClass;
import com.gradelens.entity.User;
import com.gradelens.repository.AssignmentRepository;
import com.gradelens.repository.RubricRepository;
import com.gradelens.repository.SchoolClassRepository;
import com.gradelens.repository.SubmissionRepository;
import com.gradelens.repository.UserRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AssignmentService {

    private final AssignmentRepository assignmentRepository;
    private final RubricRepository rubricRepository;
    private final UserRepository userRepository;
    private final SubmissionRepository submissionRepository;
    private final SchoolClassRepository schoolClassRepository;

    public AssignmentService(AssignmentRepository assignmentRepository,
            RubricRepository rubricRepository,
            UserRepository userRepository,
            SubmissionRepository submissionRepository,
            SchoolClassRepository schoolClassRepository) {
        this.assignmentRepository = assignmentRepository;
        this.rubricRepository = rubricRepository;
        this.userRepository = userRepository;
        this.submissionRepository = submissionRepository;
        this.schoolClassRepository = schoolClassRepository;
    }

    @Transactional
    public AssignmentResponse create(Long teacherId, AssignmentRequest request) {
        User teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Teacher not found"));

        if (request.dueDate().isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Due date must be in the future");
        }

        Assignment assignment = new Assignment();
        assignment.setTeacher(teacher);
        assignment.setStatus(AssignmentStatus.OPEN);
        apply(assignment, teacherId, request);
        return toResponse(assignmentRepository.save(assignment));
    }

    @Transactional(readOnly = true)
    public List<AssignmentResponse> findMine(Long teacherId) {
        return assignmentRepository.findByTeacherIdOrderByCreatedAtDesc(teacherId)
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public AssignmentResponse update(Long teacherId, Long assignmentId, AssignmentRequest request) {
        Assignment assignment = findOwned(teacherId, assignmentId);
        apply(assignment, teacherId, request);
        return toResponse(assignmentRepository.save(assignment));
    }

    @Transactional
    public void delete(Long teacherId, Long assignmentId) {
        Assignment assignment = findOwned(teacherId, assignmentId);
        if (submissionRepository.existsByAssignmentId(assignmentId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Students have already submitted work for this assignment, so it can't be deleted");
        }
        assignmentRepository.delete(assignment);
    }

    // copies the request onto the assignment and links the chosen rubric and class
    private void apply(Assignment assignment, Long teacherId, AssignmentRequest request) {
        assignment.setRubric(findOwnedRubric(teacherId, request.rubricId()));
        assignment.setSchoolClass(findOwnedClass(teacherId, request.classId()));
        assignment.setTitle(request.title().trim());
        assignment.setDescription(blankToNull(request.description()));
        assignment.setDueDate(request.dueDate());
    }

    // a teacher can only apply rubrics they created
    private Rubric findOwnedRubric(Long teacherId, Long rubricId) {
        Rubric rubric = rubricRepository.findById(rubricId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rubric not found"));
        if (!rubric.getTeacher().getId().equals(teacherId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only use your own rubrics");
        }
        return rubric;
    }

    // a teacher can only post assignments to classes they teach
    private SchoolClass findOwnedClass(Long teacherId, Long classId) {
        SchoolClass sc = schoolClassRepository.findById(classId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Class not found"));
        if (!sc.getTeacher().getId().equals(teacherId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only use your own classes");
        }
        return sc;
    }

    private Assignment findOwned(Long teacherId, Long assignmentId) {
        Assignment assignment = assignmentRepository.findById(assignmentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assignment not found"));
        if (!assignment.getTeacher().getId().equals(teacherId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only manage your own assignments");
        }
        return assignment;
    }

    private AssignmentResponse toResponse(Assignment a) {
        Rubric rubric = a.getRubric();
        SchoolClass sc = a.getSchoolClass();
        BigDecimal total = rubric.getCriteria().stream()
                .map(RubricCriterion::getMaxPoints)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return new AssignmentResponse(a.getId(), a.getTitle(), a.getDescription(),
                a.getDueDate(), a.getStatus(), a.getCreatedAt(),
                rubric.getId(), rubric.getRubricName(), total,
                sc == null ? null : sc.getId(),
                sc == null ? null : sc.getClassCode(),
                sc == null ? null : sc.getClassName());
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}