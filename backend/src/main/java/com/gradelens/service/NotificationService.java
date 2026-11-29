package com.gradelens.service;

import com.gradelens.dto.NotificationResponse;
import com.gradelens.entity.Notification;
import com.gradelens.entity.NotificationType;
import com.gradelens.entity.User;
import com.gradelens.repository.NotificationRepository;
import com.gradelens.repository.UserRepository;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

/**
 * HOW OTHER FEATURES USE THIS:
 * inject NotificationService, then call one line, for example:
 *
 *   notificationService.send(studentId, "Grade released",
 *           "Your grade for Essay 1 is now available.", NotificationType.GRADE_RELEASED);
 */
@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository,
                               UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
    }

    // ---- used by other features (assignments, grading, deadline job) ----

    @Transactional
    public void send(Long userId, String title, String message, NotificationType type) {
        save(userId, title, message, type);
    }

    @Transactional
    public void sendToMany(Collection<Long> userIds, String title, String message, NotificationType type) {
        userIds.forEach(id -> save(id, title, message, type));
    }

    // ---- used by the notifications page ----

    @Transactional(readOnly = true)
    public List<NotificationResponse> findMine(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(this::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public long unreadCount(Long userId) {
        return notificationRepository.countByUserIdAndReadAtIsNull(userId);
    }

    @Transactional
    public NotificationResponse markRead(Long userId, Long id) {
        // looked up by id AND owner, so nobody can read someone else's notification
        Notification n = notificationRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found"));
        if (n.getReadAt() == null) {
            n.setReadAt(LocalDateTime.now());
        }
        return toResponse(n);
    }

    @Transactional
    public void markAllRead(Long userId) {
        LocalDateTime now = LocalDateTime.now();
        notificationRepository.findByUserIdAndReadAtIsNull(userId)
                .forEach(n -> n.setReadAt(now));
    }

    // TEMPORARY: lets you test the page before other features exist. Delete later.
    @Transactional
    public NotificationResponse sendTest(Long userId) {
        return toResponse(save(userId, "Test notification",
                "If you can see this, notifications are working.", NotificationType.SYSTEM));
    }

    private Notification save(Long userId, String title, String message, NotificationType type) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));
        Notification n = new Notification();
        n.setUser(user);
        n.setTitle(title);
        n.setMessage(message);
        n.setNotificationType(type);
        return notificationRepository.save(n);
    }

    private NotificationResponse toResponse(Notification n) {
        return new NotificationResponse(
                n.getId(),
                n.getTitle(),
                n.getMessage(),
                n.getNotificationType().name(),
                n.getCreatedAt(),
                n.getReadAt());
    }
}
