package com.ali.hrmanagement.service;

import com.ali.hrmanagement.dto.vacation.VacationBalanceResponse;
import com.ali.hrmanagement.dto.vacation.VacationPolicyRequest;
import com.ali.hrmanagement.entity.*;
import com.ali.hrmanagement.exception.ResourceNotFoundException;
import com.ali.hrmanagement.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.List;

@Service
public class VacationService {

    @Autowired private VacationBalanceRepository vacationBalanceRepository;
    @Autowired private VacationPolicyRepository vacationPolicyRepository;
    @Autowired private EmployeeRepository employeeRepository;

    public VacationBalanceResponse getBalance(Long employeeId, Integer year) {
        final int effectiveYear = (year != null) ? year : LocalDate.now().getYear();
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));

        VacationBalance balance = vacationBalanceRepository.findByEmployeeIdAndYear(employeeId, effectiveYear)
                .orElseGet(() -> createInitialBalance(employee, effectiveYear));

        VacationPolicy policy = vacationPolicyRepository.findLatestByEmployeeId(employeeId)
                .orElse(null);

        return VacationBalanceResponse.builder()
                .employeeId(employeeId)
                .employeeName(employee.getFirstName() + " " + employee.getLastName())
                .year(effectiveYear)
                .annualDays(policy != null ? policy.getAnnualDays() : 18)
                .accruedDays(balance.getAccruedDays())
                .usedDays(balance.getUsedDays())
                .remainingDays(balance.getRemainingDays())
                .build();
    }

    @Transactional
    public void setPolicy(VacationPolicyRequest request) {
        Employee employee = employeeRepository.findById(request.getEmployeeId())
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found"));

        VacationPolicy policy = VacationPolicy.builder()
                .employee(employee)
                .annualDays(request.getAnnualDays())
                .effectiveFrom(request.getEffectiveFrom())
                .build();
        vacationPolicyRepository.save(policy);
    }

    @Transactional
    public void processMonthlyAccrual() {
        int currentYear = LocalDate.now().getYear();
        List<Employee> employees = employeeRepository.findAll();

        for (Employee employee : employees) {
            if (employee.getStatus() != EmploymentStatus.ACTIVE) continue;

            VacationPolicy policy = vacationPolicyRepository.findLatestByEmployeeId(employee.getId())
                    .orElse(null);
            if (policy == null) continue;

            BigDecimal monthlyAccrual = BigDecimal.valueOf(policy.getAnnualDays())
                    .divide(BigDecimal.valueOf(12), 2, RoundingMode.HALF_UP);

            VacationBalance balance = vacationBalanceRepository
                    .findByEmployeeIdAndYear(employee.getId(), currentYear)
                    .orElseGet(() -> createInitialBalance(employee, currentYear));

            // Only accrue if employee has been working this month
            LocalDate startDate = employee.getStartDate() != null ? employee.getStartDate() : employee.getHireDate();
            if (startDate == null || startDate.isAfter(LocalDate.now())) continue;

            balance.setAccruedDays(balance.getAccruedDays().add(monthlyAccrual));
            balance.setRemainingDays(balance.getAccruedDays().subtract(balance.getUsedDays()));
            vacationBalanceRepository.save(balance);
        }
    }

    public void deductBalance(Long employeeId, BigDecimal days, Integer year) {
        VacationBalance balance = vacationBalanceRepository.findByEmployeeIdAndYear(employeeId, year)
                .orElseThrow(() -> new ResourceNotFoundException("Vacation balance not found"));
        balance.setUsedDays(balance.getUsedDays().add(days));
        balance.setRemainingDays(balance.getAccruedDays().subtract(balance.getUsedDays()));
        vacationBalanceRepository.save(balance);
    }

    public void restoreBalance(Long employeeId, BigDecimal days, Integer year) {
        VacationBalance balance = vacationBalanceRepository.findByEmployeeIdAndYear(employeeId, year)
                .orElseThrow(() -> new ResourceNotFoundException("Vacation balance not found"));
        balance.setUsedDays(balance.getUsedDays().subtract(days).max(BigDecimal.ZERO));
        balance.setRemainingDays(balance.getAccruedDays().subtract(balance.getUsedDays()));
        vacationBalanceRepository.save(balance);
    }

    private VacationBalance createInitialBalance(Employee employee, Integer year) {
        VacationPolicy policy = vacationPolicyRepository.findLatestByEmployeeId(employee.getId())
                .orElse(null);

        BigDecimal accrued = calculateAccruedToDate(employee, policy, year);

        VacationBalance balance = VacationBalance.builder()
                .employee(employee)
                .year(year)
                .accruedDays(accrued)
                .usedDays(BigDecimal.ZERO)
                .remainingDays(accrued)
                .build();
        return vacationBalanceRepository.save(balance);
    }

    private BigDecimal calculateAccruedToDate(Employee employee, VacationPolicy policy, int year) {
        if (policy == null) return BigDecimal.ZERO;

        LocalDate startDate = employee.getStartDate() != null ? employee.getStartDate() : employee.getHireDate();
        if (startDate == null) return BigDecimal.ZERO;

        LocalDate now = LocalDate.now();
        LocalDate yearStart = LocalDate.of(year, 1, 1);
        LocalDate accrualStart = startDate.isAfter(yearStart) ? startDate : yearStart;

        if (accrualStart.isAfter(now)) return BigDecimal.ZERO;

        long monthsWorked = ChronoUnit.MONTHS.between(
                YearMonth.from(accrualStart),
                YearMonth.from(now)
        ) + 1;

        BigDecimal monthlyRate = BigDecimal.valueOf(policy.getAnnualDays())
                .divide(BigDecimal.valueOf(12), 2, RoundingMode.HALF_UP);

        return monthlyRate.multiply(BigDecimal.valueOf(monthsWorked));
    }
}
