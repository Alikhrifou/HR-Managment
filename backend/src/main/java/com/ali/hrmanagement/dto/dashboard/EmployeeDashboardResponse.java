package com.ali.hrmanagement.dto.dashboard;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeDashboardResponse {
    private String fullName;
    private String position;
    private String departmentName;
    private LocalDate startDate;
    private int annualDays;
    private BigDecimal accruedDays;
    private BigDecimal usedDays;
    private BigDecimal remainingDays;
    private long pendingRequests;
    private long unreadNotifications;
}
