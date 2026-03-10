package com.ali.hrmanagement.dto.dashboard;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DirectorDashboardResponse {
    private long teamSize;
    private long pendingLeaveRequests;
    private List<TeamMemberSummary> teamMembers;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class TeamMemberSummary {
        private Long employeeId;
        private String fullName;
        private String position;
        private String profilePhotoUrl;
        private double remainingVacationDays;
    }
}
