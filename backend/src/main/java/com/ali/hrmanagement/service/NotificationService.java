package com.ali.hrmanagement.service;

import com.ali.hrmanagement.dto.notification.NotificationRequest;
import com.ali.hrmanagement.dto.notification.NotificationResponse;
import com.ali.hrmanagement.entity.*;
import com.ali.hrmanagement.exception.ResourceNotFoundException;
import com.ali.hrmanagement.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    @Autowired private NotificationRepository notificationRepository;
    @Autowired private NotificationReadRepository notificationReadRepository;
    @Autowired private EmployeeRepository employeeRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private EmailService emailService;

    @Transactional
    public NotificationResponse send(Long senderUserId, NotificationRequest request) {
        User sender = userRepository.findById(senderUserId)
                .orElse(null);

        Notification notification = Notification.builder()
                .sender(sender)
                .title(request.getTitle())
                .message(request.getMessage())
                .type(request.getType())
                .targetType(request.getTargetType())
                .targetId(request.getTargetId())
                .build();

        notificationRepository.save(notification);

        // Fan-out: create NotificationRead entries for target employees
        List<Employee> targets = resolveTargets(request);
        for (Employee employee : targets) {
            NotificationRead read = NotificationRead.builder()
                    .notification(notification)
                    .employee(employee)
                    .isRead(false)
                    .build();
            notificationReadRepository.save(read);

            // Send email for ALERT type
            if (request.getType() == NotificationType.ALERT && employee.getEmail() != null) {
                try {
                    emailService.sendAlertNotification(employee.getEmail(), notification);
                } catch (Exception ignored) {}
            }
        }

        return toResponse(notification, false, null);
    }

    public List<NotificationResponse> getMyNotifications(Long employeeId) {
        return notificationReadRepository.findByEmployeeIdOrderByCreatedAtDesc(employeeId)
                .stream()
                .map(nr -> toResponse(nr.getNotification(), nr.getIsRead(), nr.getReadAt()))
                .collect(Collectors.toList());
    }

    @Transactional
    public void markAsRead(Long notificationId, Long employeeId) {
        NotificationRead read = notificationReadRepository
                .findByNotificationIdAndEmployeeId(notificationId, employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found"));
        read.setIsRead(true);
        read.setReadAt(LocalDateTime.now());
        notificationReadRepository.save(read);
    }

    @Transactional
    public void markAllAsRead(Long employeeId) {
        notificationReadRepository.findByEmployeeIdOrderByCreatedAtDesc(employeeId)
                .forEach(nr -> {
                    if (!nr.getIsRead()) {
                        nr.setIsRead(true);
                        nr.setReadAt(LocalDateTime.now());
                        notificationReadRepository.save(nr);
                    }
                });
    }

    public long getUnreadCount(Long employeeId) {
        return notificationReadRepository.countByEmployeeIdAndIsReadFalse(employeeId);
    }

    private List<Employee> resolveTargets(NotificationRequest request) {
        return switch (request.getTargetType()) {
            case ALL -> employeeRepository.findAll();
            case DEPARTMENT -> {
                if (request.getTargetId() == null) yield List.of();
                yield employeeRepository.findByDepartmentId(request.getTargetId());
            }
            case INDIVIDUAL -> {
                if (request.getTargetId() == null) yield List.of();
                yield employeeRepository.findById(request.getTargetId())
                        .map(List::of).orElse(List.of());
            }
        };
    }

    private NotificationResponse toResponse(Notification n, Boolean isRead, java.time.LocalDateTime readAt) {
        String senderName = n.getSender() != null
                ? n.getSender().getFirstName() + " " + n.getSender().getLastName()
                : "System";
        return NotificationResponse.builder()
                .id(n.getId())
                .senderName(senderName)
                .title(n.getTitle())
                .message(n.getMessage())
                .type(n.getType())
                .targetType(n.getTargetType())
                .createdAt(n.getCreatedAt())
                .isRead(isRead)
                .readAt(readAt)
                .build();
    }
}
