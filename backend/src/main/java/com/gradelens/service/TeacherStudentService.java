package com.gradelens.service;

import com.gradelens.dto.TeacherStudentResponse;
import com.gradelens.entity.Assignment;
import com.gradelens.entity.ClassEnrollment;
import com.gradelens.entity.Grade;
import com.gradelens.entity.GradeStatus;
import com.gradelens.entity.Submission;
import com.gradelens.entity.User;
import com.gradelens.repository.AssignmentRepository;
import com.gradelens.repository.ClassEnrollmentRepository;
import com.gradelens.repository.GradeRepository;
import com.gradelens.repository.SubmissionRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TeacherStudentService {

    private final ClassEnrollmentRepository classEnrollmentRepository;
    private final AssignmentRepository assignmentRepository;
    private final SubmissionRepository submissionRepository;
    private final GradeRepository gradeRepository;

    public TeacherStudentService(
            ClassEnrollmentRepository classEnrollmentRepository,
            AssignmentRepository assignmentRepository,
            SubmissionRepository submissionRepository,
            GradeRepository gradeRepository) {
        this.classEnrollmentRepository = classEnrollmentRepository;
        this.assignmentRepository = assignmentRepository;
        this.submissionRepository = submissionRepository;
        this.gradeRepository = gradeRepository;
    }

    @Transactional(readOnly = true)
    public List<TeacherStudentResponse> getStudentsForTeacher(Long teacherId) {
        List<ClassEnrollment> enrollments = classEnrollmentRepository
                .findBySchoolClassTeacherId(teacherId);

        Map<Long, User> enrolledStudents = new LinkedHashMap<>();
        Map<Long, Set<Long>> studentClassIds = new HashMap<>();

        for (ClassEnrollment enrollment : enrollments) {
            User student = enrollment.getStudent();
            enrolledStudents.putIfAbsent(student.getId(), student);
            studentClassIds
                    .computeIfAbsent(student.getId(), k -> new HashSet<>())
                    .add(enrollment.getSchoolClass().getId());
        }

        List<User> students = enrolledStudents.values().stream()
                .sorted(Comparator.comparing(User::getLastName, String.CASE_INSENSITIVE_ORDER)
                        .thenComparing(User::getFirstName, String.CASE_INSENSITIVE_ORDER))
                .toList();

        List<Assignment> teacherAssignments = assignmentRepository.findAll().stream()
                .filter(a -> a.getTeacher().getId().equals(teacherId))
                .sorted(Comparator.comparing(Assignment::getDueDate))
                .toList();

        List<Submission> teacherSubmissions = submissionRepository
                .findByAssignmentTeacherIdOrderBySubmittedAtDesc(teacherId);

        // Map: studentId -> (assignmentId -> Submission)
        Map<Long, Map<Long, Submission>> submissionsByStudent = new HashMap<>();
        // Map: submissionId -> Grade
        Map<Long, Grade> gradesBySubmissionId = new HashMap<>();

        for (Submission sub : teacherSubmissions) {
            submissionsByStudent
                    .computeIfAbsent(sub.getStudent().getId(), k -> new HashMap<>())
                    .put(sub.getAssignment().getId(), sub);
            gradeRepository.findBySubmissionId(sub.getId())
                    .ifPresent(g -> gradesBySubmissionId.put(sub.getId(), g));
        }

        List<TeacherStudentResponse> result = new ArrayList<>();

        for (User student : students) {
            Map<Long, Submission> studentSubs = submissionsByStudent.getOrDefault(student.getId(), Map.of());
            Set<Long> enrolledClassIds = studentClassIds.getOrDefault(student.getId(), Set.of());

            List<Assignment> studentAssignments = teacherAssignments.stream()
                    .filter(a -> a.getSchoolClass() != null
                            && enrolledClassIds.contains(a.getSchoolClass().getId()))
                    .toList();

            int submittedCount = 0;
            int gradedCount = 0;
            BigDecimal pctSum = BigDecimal.ZERO;
            LocalDateTime lastSubmittedAt = null;
            List<TeacherStudentResponse.StudentAssignmentRow> rows = new ArrayList<>();

            for (Assignment assignment : studentAssignments) {
                Submission sub = studentSubs.get(assignment.getId());
                Grade grade = sub != null ? gradesBySubmissionId.get(sub.getId()) : null;

                if (sub != null) {
                    submittedCount++;
                    if (lastSubmittedAt == null || sub.getSubmittedAt().isAfter(lastSubmittedAt)) {
                        lastSubmittedAt = sub.getSubmittedAt();
                    }
                }

                boolean isReleased = grade != null && grade.getStatus() == GradeStatus.RELEASED;
                if (isReleased && grade.getMaxScore().compareTo(BigDecimal.ZERO) > 0) {
                    gradedCount++;
                    BigDecimal pct = grade.getTotalScore()
                            .multiply(BigDecimal.valueOf(100))
                            .divide(grade.getMaxScore(), 2, RoundingMode.HALF_UP);
                    pctSum = pctSum.add(pct);
                }

                rows.add(new TeacherStudentResponse.StudentAssignmentRow(
                        assignment.getId(),
                        assignment.getTitle(),
                        sub != null ? sub.getStatus().name() : "NOT_SUBMITTED",
                        grade != null ? grade.getStatus().name() : "UNGRADED",
                        isReleased ? grade.getTotalScore() : null,
                        isReleased ? grade.getMaxScore() : null
                ));
            }

            BigDecimal avgPct = gradedCount > 0
                    ? pctSum.divide(BigDecimal.valueOf(gradedCount), 1, RoundingMode.HALF_UP)
                    : null;

            result.add(new TeacherStudentResponse(
                    student.getId(),
                    student.getFirstName() + " " + student.getLastName(),
                    student.getEmail(),
                    student.getAccountStatus().name(),
                    submittedCount,
                    studentAssignments.size(),
                    gradedCount,
                    avgPct,
                    lastSubmittedAt,
                    rows
            ));
        }

        return result;
    }
}