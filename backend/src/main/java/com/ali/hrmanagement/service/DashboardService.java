package com.ali.hrmanagement.service;

import com.ali.hrmanagement.dto.dashboard.*;
import com.ali.hrmanagement.entity.*;
import com.ali.hrmanagement.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DashboardService {

    @Autowired private EmployeeRepository employeeRepository;
    @Autowired private LeaveRequestRepository leaveRequestRepository;
    @Autowired private VacationBalanceRepository vacationBalanceRepository;
    @Autowired private NotificationReadRepository notificationReadRepository;
    @Autowired private DepartmentRepository departmentRepository;

    public DrhDashboardResponse getDrhDashboard() {
        long totalEmployees = employeeRepository.count();
        LocalDateTime monthStart = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        long newHires = employeeRepository.countByCreatedAtAfter(monthStart);

        long pendingLeaves = leaveRequestRepository.findByStatus(LeaveStatus.PENDING).size();
        long leavesThisMonth = leaveRequestRepository.countByStatusAndCreatedAtBetween(
                LeaveStatus.APPROVED, monthStart, LocalDateTime.now());

        // Employees by department
        Map<String, Long> byDept = new LinkedHashMap<>();
        departmentRepository.findAll().forEach(d -> {
            long count = employeeRepository.findByDepartmentId(d.getId()).size();
            byDept.put(d.getName(), count);
        });

        // Low balance employees (< 2 days remaining)
        int currentYear = LocalDate.now().getYear();
        List<DrhDashboardResponse.LowBalanceEmployee> lowBalance =
                vacationBalanceRepository.findByRemainingDaysLessThanAndYear(BigDecimal.valueOf(2), currentYear)
                        .stream()
                        .map(vb -> DrhDashboardResponse.LowBalanceEmployee.builder()
                                .employeeId(vb.getEmployee().getId())
                                .fullName(vb.getEmployee().getFirstName() + " " + vb.getEmployee().getLastName())
                                .remainingDays(vb.getRemainingDays().doubleValue())
                                .build())
                        .collect(Collectors.toList());

        return DrhDashboardResponse.builder()
                .totalEmployees(totalEmployees)
                .newHiresThisMonth(newHires)
                .pendingLeaveRequests(pendingLeaves)
                .leaveRequestsThisMonth(leavesThisMonth)
                .employeesByDepartment(byDept)
                .lowBalanceEmployees(lowBalance)
                .recentActivities(List.of())
                .build();
    }

    public DirectorDashboardResponse getDirectorDashboard(Long directorId) {
        List<Employee> team = employeeRepository.findByDirectorId(directorId);
        long pendingLeaves = leaveRequestRepository.findByDirectorIdAndStatus(directorId, LeaveStatus.PENDING).size();

        int currentYear = LocalDate.now().getYear();
        List<DirectorDashboardResponse.TeamMemberSummary> members = team.stream().map(e -> {
            double remaining = vacationBalanceRepository
                    .findByEmployeeIdAndYear(e.getId(), currentYear)
                    .map(vb -> vb.getRemainingDays().doubleValue())
                    .orElse(0.0);
            return DirectorDashboardResponse.TeamMemberSummary.builder()
                    .employeeId(e.getId())
                    .fullName(e.getFirstName() + " " + e.getLastName())
                    .position(e.getPosition())
                    .profilePhotoUrl(e.getProfilePhotoUrl())
                    .remainingVacationDays(remaining)
                    .build();
        }).collect(Collectors.toList());

        return DirectorDashboardResponse.builder()
                .teamSize(team.size())
                .pendingLeaveRequests(pendingLeaves)
                .teamMembers(members)
                .build();
    }

    public EmployeeDashboardResponse getEmployeeDashboard(Long employeeId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow();

        int currentYear = LocalDate.now().getYear();
        VacationBalance balance = vacationBalanceRepository
                .findByEmployeeIdAndYear(employeeId, currentYear)
                .orElse(VacationBalance.builder()
                        .accruedDays(BigDecimal.ZERO)
                        .usedDays(BigDecimal.ZERO)
                        .remainingDays(BigDecimal.ZERO)
                        .build());

        long pendingRequests = leaveRequestRepository.findByEmployeeId(employeeId)
                .stream().filter(lr -> lr.getStatus() == LeaveStatus.PENDING).count();

        long unreadNotifications = notificationReadRepository.countByEmployeeIdAndIsReadFalse(employeeId);

        return EmployeeDashboardResponse.builder()
                .fullName(employee.getFirstName() + " " + employee.getLastName())
                .position(employee.getPosition())
                .departmentName(employee.getDepartment() != null ? employee.getDepartment().getName() : null)
                .startDate(employee.getStartDate())
                .annualDays(18)
                .accruedDays(balance.getAccruedDays())
                .usedDays(balance.getUsedDays())
                .remainingDays(balance.getRemainingDays())
                .pendingRequests(pendingRequests)
                .unreadNotifications(unreadNotifications)
                .build();
    }
}
