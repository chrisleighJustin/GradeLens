package com.gradelens.service;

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

    public RubricService(RubricRepository rubricRepository, UserRepository userRepository) {
        this.rubricRepository = rubricRepository;
        this.userRepository = userRepository;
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