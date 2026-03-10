package com.ali.hrmanagement.dto.notification;

import com.ali.hrmanagement.entity.NotificationTargetType;
import com.ali.hrmanagement.entity.NotificationType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationResponse {
    private Long id;
    private String senderName;
    private String title;
    private String message;
    private NotificationType type;
    private NotificationTargetType targetType;
    private LocalDateTime createdAt;
    private Boolean isRead;
    private LocalDateTime readAt;
}
