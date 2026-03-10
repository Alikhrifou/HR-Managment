package com.ali.hrmanagement.dto.dashboard;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DrhDashboardResponse {
    private long totalEmployees;
    private long newHiresThisMonth;
    private long pendingLeaveRequests;
    private long leaveRequestsThisMonth;
    private Map<String, Long> employeesByDepartment;
    private List<LowBalanceEmployee> lowBalanceEmployees;
    private List<RecentActivity> recentActivities;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class LowBalanceEmployee {
        private Long employeeId;
        private String fullName;
        private double remainingDays;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class RecentActivity {
        private String message;
        private String type;
        private String timestamp;
    }
}
