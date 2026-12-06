package com.gradelens.service;

import com.gradelens.dto.AdminClassResponse;
import com.gradelens.dto.AdminOverviewResponse;
import com.gradelens.dto.AdminReportResponse;
import com.gradelens.dto.AdminUserResponse;
import com.gradelens.dto.CreateClassRequest;
import com.gradelens.dto.UpdateUserAdminRequest;
import com.gradelens.entity.AccountStatus;
import com.gradelens.entity.Assignment;
import com.gradelens.entity.ClassEnrollment;
import com.gradelens.entity.Grade;
import com.gradelens.entity.GradeStatus;
import com.gradelens.entity.Role;
import com.gradelens.entity.SchoolClass;
import com.gradelens.entity.Submission;
import com.gradelens.entity.SystemSetting;
import com.gradelens.entity.User;
import com.gradelens.repository.AssignmentRepository;
import com.gradelens.repository.ClassEnrollmentRepository;
import com.gradelens.repository.GradeRepository;
import com.gradelens.repository.RoleRepository;
import com.gradelens.repository.RubricRepository;
import com.gradelens.repository.SchoolClassRepository;
import com.gradelens.repository.SubmissionRepository;
import com.gradelens.repository.SystemSettingRepository;
import com.gradelens.repository.UserRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service

public class AdminService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final RubricRepository rubricRepository;
    private final AssignmentRepository assignmentRepository;
    private final SubmissionRepository submissionRepository;
    private final GradeRepository gradeRepository;
    private final SchoolClassRepository schoolClassRepository;
    private final ClassEnrollmentRepository classEnrollmentRepository;
    private final SystemSettingRepository systemSettingRepository;
    private final JoinCodeGenerator joinCodeGenerator;

    public AdminService(
            UserRepository userRepository,
            RoleRepository roleRepository,
            RubricRepository rubricRepository,
            AssignmentRepository assignmentRepository,
            SubmissionRepository submissionRepository,
            GradeRepository gradeRepository,
            SchoolClassRepository schoolClassRepository,
            ClassEnrollmentRepository classEnrollmentRepository,
            SystemSettingRepository systemSettingRepository,
            JoinCodeGenerator joinCodeGenerator) {              
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.rubricRepository = rubricRepository;
        this.assignmentRepository = assignmentRepository;
        this.submissionRepository = submissionRepository;
        this.gradeRepository = gradeRepository;
        this.schoolClassRepository = schoolClassRepository;
        this.classEnrollmentRepository = classEnrollmentRepository;
        this.systemSettingRepository = systemSettingRepository;
        this.joinCodeGenerator = joinCodeGenerator;             
    }

    // --- OVERVIEW ---

    @Transactional(readOnly = true)
    public AdminOverviewResponse getOverview() {
        List<User> allUsers = userRepository.findAll();

        long activeUsers = allUsers.stream()
                .filter(u -> u.getAccountStatus() == AccountStatus.ACTIVE)
                .count();
        long adminCount = allUsers.stream()
                .filter(u -> "ADMIN".equalsIgnoreCase(u.getRole().getRoleName()))
                .count();
        long teacherCount = allUsers.stream()
                .filter(u -> "TEACHER".equalsIgnoreCase(u.getRole().getRoleName()))
                .count();
        long studentCount = allUsers.stream()
                .filter(u -> "STUDENT".equalsIgnoreCase(u.getRole().getRoleName()))
                .count();

        long releasedGrades = gradeRepository.findAll().stream()
                .filter(g -> g.getStatus() == GradeStatus.RELEASED)
                .count();

        List<AdminOverviewResponse.RecentUserRow> recentUsers = allUsers.stream()
                .sorted(Comparator.comparing(User::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(6)
                .map(u -> new AdminOverviewResponse.RecentUserRow(
                        u.getId(),
                        u.getFirstName() + " " + u.getLastName(),
                        u.getEmail(),
                        u.getRole().getRoleName().toUpperCase(),
                        u.getAccountStatus().name(),
                        u.getCreatedAt()
                ))
                .toList();

        return new AdminOverviewResponse(
                allUsers.size(),
                activeUsers,
                adminCount,
                teacherCount,
                studentCount,
                rubricRepository.count(),
                assignmentRepository.count(),
                submissionRepository.count(),
                releasedGrades,
                recentUsers
        );
    }

    // --- USERS ---

    @Transactional(readOnly = true)
    public List<AdminUserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .sorted(Comparator.comparing(User::getId))
                .map(this::toUserResponse)
                .toList();
    }

    @Transactional
    public AdminUserResponse updateUser(Long currentAdminId, Long targetUserId, UpdateUserAdminRequest req) {
        User target = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (req.role() != null && !req.role().isBlank()) {
            String normalizedRole = req.role().trim().toUpperCase();
            if (target.getId().equals(currentAdminId) && !"ADMIN".equals(normalizedRole)) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot remove your own ADMIN role");
            }
            Role role = roleRepository.findByRoleNameIgnoreCase(normalizedRole)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid role: " + normalizedRole));
            target.setRole(role);
        }

        if (req.accountStatus() != null && !req.accountStatus().isBlank()) {
            AccountStatus status;
            try {
                status = AccountStatus.valueOf(req.accountStatus().trim().toUpperCase());
            } catch (IllegalArgumentException ex) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid account status");
            }
            if (target.getId().equals(currentAdminId) && status == AccountStatus.INACTIVE) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "You cannot deactivate your own account");
            }
            target.setAccountStatus(status);
        }

        return toUserResponse(userRepository.save(target));
    }

    private AdminUserResponse toUserResponse(User u) {
        return new AdminUserResponse(
                u.getId(),
                u.getFirstName(),
                u.getLastName(),
                u.getFirstName() + " " + u.getLastName(),
                u.getEmail(),
                u.getRole().getRoleName().toUpperCase(),
                u.getAccountStatus().name(),
                u.getCreatedAt()
        );
    }

    // --- CLASSES ---

    @Transactional(readOnly = true)
    public List<AdminClassResponse> getAllClasses() {
        return schoolClassRepository.findAllByOrderByCreatedAtDesc().stream()
                .map(this::toClassResponse)
                .toList();
    }

    @Transactional
    public AdminClassResponse createClass(CreateClassRequest req) {
        if (req.classCode() == null || req.classCode().isBlank()
                || req.className() == null || req.className().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Class code and name are required");
        }
        if (req.teacherId() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Please assign a teacher");
        }

        User teacher = userRepository.findById(req.teacherId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Teacher not found"));
        if (!"TEACHER".equalsIgnoreCase(teacher.getRole().getRoleName())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Selected user is not a teacher");
        }

        SchoolClass sc = new SchoolClass();
        sc.setClassCode(req.classCode().trim().toUpperCase());
        sc.setJoinCode(joinCodeGenerator.generateUnique());
        sc.setClassName(req.className().trim());
        sc.setSection(req.section() == null || req.section().isBlank() ? "Section A" : req.section().trim());
        sc.setTerm(req.term() == null || req.term().isBlank() ? "AY 2026-2027 · 1st Sem" : req.term().trim());
        sc.setTeacher(teacher);
        sc.setStatus("ACTIVE");

        return toClassResponse(schoolClassRepository.save(sc));
    }

    @Transactional
    public AdminClassResponse toggleClassStatus(Long classId) {
        SchoolClass sc = schoolClassRepository.findById(classId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Class not found"));
        sc.setStatus("ACTIVE".equalsIgnoreCase(sc.getStatus()) ? "ARCHIVED" : "ACTIVE");
        return toClassResponse(schoolClassRepository.save(sc));
    }

    @Transactional
    public AdminClassResponse enrollStudent(Long classId, Long studentId) {
        SchoolClass sc = schoolClassRepository.findById(classId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Class not found"));
        User student = userRepository.findById(studentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));

        if (!"STUDENT".equalsIgnoreCase(student.getRole().getRoleName())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Only STUDENT accounts can be enrolled");
        }
        if (classEnrollmentRepository.existsBySchoolClassIdAndStudentId(classId, studentId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Student is already enrolled in this class");
        }

        ClassEnrollment enrollment = new ClassEnrollment();
        enrollment.setSchoolClass(sc);
        enrollment.setStudent(student);
        classEnrollmentRepository.save(enrollment);

        return toClassResponse(sc);
    }

    @Transactional
    public AdminClassResponse removeEnrollment(Long classId, Long studentId) {
        SchoolClass sc = schoolClassRepository.findById(classId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Class not found"));
        ClassEnrollment enrollment = classEnrollmentRepository
                .findBySchoolClassIdAndStudentId(classId, studentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Enrollment not found"));
        classEnrollmentRepository.delete(enrollment);
        return toClassResponse(sc);
    }

    private AdminClassResponse toClassResponse(SchoolClass sc) {
        List<AdminClassResponse.EnrolledStudentRow> students = classEnrollmentRepository
                .findBySchoolClassId(sc.getId()).stream()
                .map(e -> new AdminClassResponse.EnrolledStudentRow(
                        e.getStudent().getId(),
                        e.getStudent().getFirstName() + " " + e.getStudent().getLastName(),
                        e.getStudent().getEmail(),
                        e.getEnrolledAt()
                ))
                .toList();

        return new AdminClassResponse(
                sc.getId(),
                sc.getClassCode(),
                sc.getJoinCode(),
                sc.getClassName(),
                sc.getSection(),
                sc.getTerm(),
                sc.getTeacher().getId(),
                sc.getTeacher().getFirstName() + " " + sc.getTeacher().getLastName(),
                sc.getTeacher().getEmail(),
                sc.getStatus(),
                sc.getCreatedAt(),
                students
        );
    }

    // --- REPORTS ---

    @Transactional(readOnly = true)
    public AdminReportResponse getReports() {
        List<SchoolClass> classes = schoolClassRepository.findAll();
        long activeClasses = classes.stream()
                .filter(c -> "ACTIVE".equalsIgnoreCase(c.getStatus()))
                .count();

        List<Assignment> allAssignments = assignmentRepository.findAll();
        List<Submission> allSubmissions = submissionRepository.findAll();
        List<Grade> allGrades = gradeRepository.findAll();

        List<Grade> released = allGrades.stream()
                .filter(g -> g.getStatus() == GradeStatus.RELEASED && g.getMaxScore().compareTo(BigDecimal.ZERO) > 0)
                .toList();

        BigDecimal systemAvg = null;
        if (!released.isEmpty()) {
            BigDecimal sumPct = released.stream()
                    .map(g -> g.getTotalScore().multiply(BigDecimal.valueOf(100))
                            .divide(g.getMaxScore(), 2, RoundingMode.HALF_UP))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            systemAvg = sumPct.divide(BigDecimal.valueOf(released.size()), 1, RoundingMode.HALF_UP);
        }

        List<AdminReportResponse.AssignmentReportRow> assignmentRows = allAssignments.stream()
                .sorted(Comparator.comparing(Assignment::getDueDate))
                .map(a -> {
                    List<Submission> subs = allSubmissions.stream()
                            .filter(s -> s.getAssignment().getId().equals(a.getId()))
                            .toList();
                    List<Grade> aGrades = released.stream()
                            .filter(g -> g.getSubmission().getAssignment().getId().equals(a.getId()))
                            .toList();

                    BigDecimal avg = null;
                    if (!aGrades.isEmpty()) {
                        BigDecimal s = aGrades.stream()
                                .map(g -> g.getTotalScore().multiply(BigDecimal.valueOf(100))
                                        .divide(g.getMaxScore(), 2, RoundingMode.HALF_UP))
                                .reduce(BigDecimal.ZERO, BigDecimal::add);
                        avg = s.divide(BigDecimal.valueOf(aGrades.size()), 1, RoundingMode.HALF_UP);
                    }

                    return new AdminReportResponse.AssignmentReportRow(
                            a.getId(),
                            a.getTitle(),
                            a.getTeacher().getFirstName() + " " + a.getTeacher().getLastName(),
                            a.getStatus().name(),
                            a.getDueDate(),
                            subs.size(),
                            aGrades.size(),
                            avg
                    );
                })
                .toList();

        List<User> teachers = userRepository
                .findByRoleRoleNameIgnoreCaseOrderByLastNameAscFirstNameAsc("TEACHER");
        var allRubrics = rubricRepository.findAll();

        List<AdminReportResponse.TeacherReportRow> teacherRows = teachers.stream()
                .map(t -> {
                    int rCount = (int) allRubrics.stream()
                            .filter(r -> r.getTeacher().getId().equals(t.getId()))
                            .count();
                    int aCount = (int) allAssignments.stream()
                            .filter(a -> a.getTeacher().getId().equals(t.getId()))
                            .count();
                    int gCount = (int) released.stream()
                            .filter(g -> g.getSubmission().getAssignment().getTeacher().getId().equals(t.getId()))
                            .count();
                    return new AdminReportResponse.TeacherReportRow(
                            t.getId(),
                            t.getFirstName() + " " + t.getLastName(),
                            t.getEmail(),
                            rCount,
                            aCount,
                            gCount
                    );
                })
                .toList();

        return new AdminReportResponse(
                classes.size(),
                activeClasses,
                classEnrollmentRepository.count(),
                allAssignments.size(),
                allSubmissions.size(),
                released.size(),
                systemAvg,
                assignmentRows,
                teacherRows
        );
    }

    // --- SETTINGS ---

    @Transactional(readOnly = true)
    public Map<String, String> getSettings() {
        Map<String, String> defaults = new LinkedHashMap<>();
        defaults.put("institutionName", "GradeLens University");
        defaults.put("academicTerm", "AY 2026-2027 · 1st Semester");
        defaults.put("passingGradePct", "75");
        defaults.put("maxUploadMb", "10");
        defaults.put("allowSelfRegistration", "true");
        defaults.put("maintenanceMode", "false");

        systemSettingRepository.findAll()
                .forEach(s -> defaults.put(s.getSettingKey(), s.getSettingValue()));
        return defaults;
    }

    @Transactional
    public Map<String, String> updateSettings(Map<String, String> updates) {
        if (updates != null) {
            updates.forEach((key, val) -> {
                if (key != null && !key.isBlank() && val != null) {
                    SystemSetting setting = systemSettingRepository.findById(key)
                            .orElseGet(() -> new SystemSetting(key, val));
                    setting.setSettingValue(val.trim());
                    systemSettingRepository.save(setting);
                }
            });
        }
        return getSettings();
    }
}