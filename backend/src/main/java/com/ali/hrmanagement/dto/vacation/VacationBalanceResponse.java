package com.ali.hrmanagement.dto.vacation;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VacationBalanceResponse {
    private Long employeeId;
    private String employeeName;
    private Integer year;
    private Integer annualDays;
    private BigDecimal accruedDays;
    private BigDecimal usedDays;
    private BigDecimal remainingDays;
}
