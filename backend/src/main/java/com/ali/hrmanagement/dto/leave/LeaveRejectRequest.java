package com.ali.hrmanagement.dto.leave;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LeaveRejectRequest {
    @NotBlank(message = "Rejection reason is required")
    private String rejectionReason;
}
