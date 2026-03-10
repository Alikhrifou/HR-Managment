package com.ali.hrmanagement.dto.leave;

import com.ali.hrmanagement.entity.LeaveStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CalendarEventResponse {
    private Long leaveRequestId;
    private LocalDate startDate;
    private LocalDate endDate;
    private LeaveStatus status;
    private String employeeName;
}
