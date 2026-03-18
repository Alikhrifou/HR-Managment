package com.ali.hrmanagement.controller;

import com.ali.hrmanagement.dto.notification.NotificationRequest;
import com.ali.hrmanagement.dto.notification.NotificationResponse;
import com.ali.hrmanagement.repository.UserRepository;
import com.ali.hrmanagement.service.NotificationService;
import com.ali.hrmanagement.util.AuthUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/notifications")
@Tag(name = "Notifications", description = "Notification management")
@SecurityRequirement(name = "Bearer Token")
public class NotificationController {

    private final NotificationService notificationService;
    private final UserRepository userRepository;

    public NotificationController(NotificationService notificationService, UserRepository userRepository) {
        this.notificationService = notificationService;
        this.userRepository = userRepository;
    }

    @PostMapping
    @Operation(summary = "Send a notification (DRH)")
    public ResponseEntity<NotificationResponse> send(
            @Valid @RequestBody NotificationRequest request,
            Authentication authentication) {
        Long senderUserId = AuthUtils.resolveUserId(authentication, userRepository);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(notificationService.send(senderUserId, request));
    }

    @GetMapping("/my/{employeeId}")
    @Operation(summary = "Get my notifications")
    public ResponseEntity<List<NotificationResponse>> getMyNotifications(@PathVariable Long employeeId) {
        return ResponseEntity.ok(notificationService.getMyNotifications(employeeId));
    }

    @PutMapping("/{id}/read")
    @Operation(summary = "Mark a notification as read")
    public ResponseEntity<Void> markAsRead(@PathVariable Long id, @RequestParam Long employeeId) {
        notificationService.markAsRead(id, employeeId);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/read-all/{employeeId}")
    @Operation(summary = "Mark all notifications as read")
    public ResponseEntity<Void> markAllAsRead(@PathVariable Long employeeId) {
        notificationService.markAllAsRead(employeeId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/unread-count/{employeeId}")
    @Operation(summary = "Get unread notification count")
    public ResponseEntity<Long> getUnreadCount(@PathVariable Long employeeId) {
        return ResponseEntity.ok(notificationService.getUnreadCount(employeeId));
    }
}
