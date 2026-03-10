package com.ali.hrmanagement.dto.vacation;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

@Data
public class VacationPolicyRequest {
    @NotNull(message = "Employee ID is required")
    private Long employeeId;

    @NotNull
    @Min(1)
    private Integer annualDays;

    @NotNull
    private LocalDate effectiveFrom;
}
