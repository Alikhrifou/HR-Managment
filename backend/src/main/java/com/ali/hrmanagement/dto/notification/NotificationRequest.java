package com.ali.hrmanagement.dto.notification;

import com.ali.hrmanagement.entity.NotificationTargetType;
import com.ali.hrmanagement.entity.NotificationType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class NotificationRequest {
    @NotBlank(message = "Title is required")
    private String title;

    @NotBlank(message = "Message is required")
    private String message;

    @NotNull(message = "Type is required")
    private NotificationType type;

    @NotNull(message = "Target type is required")
    private NotificationTargetType targetType;

    private Long targetId; // department id or employee id when targetType != ALL
}
