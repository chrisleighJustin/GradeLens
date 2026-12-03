package com.gradelens.service;

import com.gradelens.repository.AssignmentRepository;
import com.gradelens.dto.CriterionRequest;
import com.gradelens.dto.CriterionResponse;
import com.gradelens.dto.RubricRequest;
import com.gradelens.dto.RubricResponse;
import com.gradelens.entity.Rubric;
import com.gradelens.entity.RubricCriterion;
import com.gradelens.entity.User;
import com.gradelens.repository.RubricRepository;
import com.gradelens.repository.UserRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class RubricService {

    private final RubricRepository rubricRepository;
    private final UserRepository userRepository;
    private final AssignmentRepository assignmentRepository;

    public RubricService(RubricRepository rubricRepository,
            UserRepository userRepository,
            AssignmentRepository assignmentRepository) {
        this.rubricRepository = rubricRepository;
        this.userRepository = userRepository;
        this.assignmentRepository = assignmentRepository;
    }

    @Transactional
    public RubricResponse create(Long teacherId, RubricRequest request) {
        User teacher = userRepository.findById(teacherId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Teacher not found"));

        Rubric rubric = new Rubric();
        rubric.setTeacher(teacher);
        rubric.setRubricName(request.rubricName().trim());
        rubric.setDescription(blankToNull(request.description()));

        for (CriterionRequest c : request.criteria()) {
            RubricCriterion criterion = new RubricCriterion();
            criterion.setCriterionName(c.criterionName().trim());
            criterion.setDescription(blankToNull(c.description()));
            criterion.setMaxPoints(c.maxPoints());
            rubric.addCriterion(criterion);
        }
        return toResponse(rubricRepository.save(rubric));
    }

    @Transactional(readOnly = true)
    public List<RubricResponse> findMine(Long teacherId) {
        return rubricRepository.findByTeacherIdOrderByCreatedAtDesc(teacherId)
                .stream().map(this::toResponse).toList();
    }

    @Transactional
    public void delete(Long teacherId, Long rubricId) {
        Rubric rubric = findOwned(teacherId, rubricId);
        if (assignmentRepository.existsByRubricId(rubricId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "This rubric is used by an assignment, so it can't be deleted");
        }
        rubricRepository.delete(rubric);
    }

    @Transactional
    public RubricResponse update(Long teacherId, Long rubricId, RubricRequest request) {
        Rubric rubric = findOwned(teacherId, rubricId);
        rubric.setRubricName(request.rubricName().trim());
        rubric.setDescription(blankToNull(request.description()));

        rubric.getCriteria().clear();
        for (CriterionRequest c : request.criteria()) {
            RubricCriterion criterion = new RubricCriterion();
            criterion.setCriterionName(c.criterionName().trim());
            criterion.setDescription(blankToNull(c.description()));
            criterion.setMaxPoints(c.maxPoints());
            rubric.addCriterion(criterion);
        }
        return toResponse(rubricRepository.save(rubric));
    }

    // finds a rubric and makes sure it belongs to this teacher
    private Rubric findOwned(Long teacherId, Long rubricId) {
        Rubric rubric = rubricRepository.findById(rubricId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Rubric not found"));
        if (!rubric.getTeacher().getId().equals(teacherId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only manage your own rubrics");
        }
        return rubric;
    }

    // total points = sum of every criterion's max points
    private RubricResponse toResponse(Rubric rubric) {
        List<CriterionResponse> criteria = rubric.getCriteria().stream()
                .map(c -> new CriterionResponse(
                        c.getId(), c.getCriterionName(), c.getDescription(), c.getMaxPoints()))
                .toList();
        BigDecimal total = criteria.stream()
                .map(CriterionResponse::maxPoints)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return new RubricResponse(rubric.getId(), rubric.getRubricName(),
                rubric.getDescription(), total, rubric.getCreatedAt(), criteria);
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}