package com.ali.hrmanagement.service;

import com.ali.hrmanagement.dto.leave.*;
import com.ali.hrmanagement.entity.*;
import com.ali.hrmanagement.exception.BadRequestException;
import com.ali.hrmanagement.exception.ResourceNotFoundException;
import com.ali.hrmanagement.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class LeaveRequestService {

    @Autowired private LeaveRequestRepository leaveRequestRepository;
    @Autowired private EmployeeRepository employeeRepository;
    @Autowired private VacationService vacationService;
    @Autowired private PublicHolidayRepository publicHolidayRepository;
    @Autowired private EmailService emailService;
    @Autowired private AuditLogService auditLogService;
    @Autowired private VacationBalanceRepository vacationBalanceRepository;

    @Transactional
    public LeaveRequestResponse create(Long employeeId, LeaveRequestCreate request) {
        Employee employee = findEmployee(employeeId);

        validateDates(request.getStartDate(), request.getEndDate());

        BigDecimal totalDays = calculateWorkingDays(request.getStartDate(), request.getEndDate());

        // Check balance
        int year = request.getStartDate().getYear();
        VacationBalance balance = vacationBalanceRepository.findByEmployeeIdAndYear(employeeId, year)
                .orElseThrow(() -> new BadRequestException("No vacation balance found for this year"));

        if (balance.getRemainingDays().compareTo(totalDays) < 0) {
            throw new BadRequestException("Insufficient vacation balance. Available: "
                    + balance.getRemainingDays() + " days, Requested: " + totalDays + " days");
        }

        LeaveRequest leaveRequest = LeaveRequest.builder()
                .employee(employee)
                .director(employee.getDirector())
                .startDate(request.getStartDate())
                .endDate(request.getEndDate())
                .totalDays(totalDays)
                .status(LeaveStatus.PENDING)
                .employeeNote(request.getEmployeeNote())
                .build();

        LeaveRequest saved = leaveRequestRepository.save(leaveRequest);

        auditLogService.log(employee.getUser() != null ? employee.getUser().getId() : null,
                "LEAVE_REQUEST_SUBMITTED", "LeaveRequest", saved.getId(),
                employee.getFirstName() + " submitted leave request");

        return toResponse(saved);
    }

    @Transactional
    public LeaveRequestResponse approve(Long requestId, Long directorUserId) {
        LeaveRequest leaveRequest = findRequest(requestId);
        validatePending(leaveRequest);

        leaveRequest.setStatus(LeaveStatus.APPROVED);
        LeaveRequest saved = leaveRequestRepository.save(leaveRequest);

        // Deduct balance
        vacationService.deductBalance(
                leaveRequest.getEmployee().getId(),
                leaveRequest.getTotalDays(),
                leaveRequest.getStartDate().getYear());

        // Notify employee
        try {
            emailService.sendLeaveStatusEmail(leaveRequest.getEmployee(), saved);
        } catch (Exception ignored) {}

        auditLogService.log(directorUserId, "LEAVE_APPROVED", "LeaveRequest", requestId,
                "Leave request approved for " + leaveRequest.getEmployee().getFirstName());

        return toResponse(saved);
    }

    @Transactional
    public LeaveRequestResponse reject(Long requestId, Long directorUserId, LeaveRejectRequest rejectRequest) {
        LeaveRequest leaveRequest = findRequest(requestId);
        validatePending(leaveRequest);

        leaveRequest.setStatus(LeaveStatus.REJECTED);
        leaveRequest.setRejectionReason(rejectRequest.getRejectionReason());
        LeaveRequest saved = leaveRequestRepository.save(leaveRequest);

        try {
            emailService.sendLeaveStatusEmail(leaveRequest.getEmployee(), saved);
        } catch (Exception ignored) {}

        auditLogService.log(directorUserId, "LEAVE_REJECTED", "LeaveRequest", requestId,
                "Leave request rejected. Reason: " + rejectRequest.getRejectionReason());

        return toResponse(saved);
    }

    @Transactional
    public void cancel(Long requestId, Long employeeId) {
        LeaveRequest leaveRequest = findRequest(requestId);
        if (!leaveRequest.getEmployee().getId().equals(employeeId)) {
            throw new BadRequestException("Not authorized to cancel this request");
        }
        if (leaveRequest.getStatus() == LeaveStatus.APPROVED) {
            vacationService.restoreBalance(
                    employeeId, leaveRequest.getTotalDays(), leaveRequest.getStartDate().getYear());
        }
        leaveRequest.setStatus(LeaveStatus.CANCELLED);
        leaveRequestRepository.save(leaveRequest);
    }

    public List<LeaveRequestResponse> getMyRequests(Long employeeId) {
        return leaveRequestRepository.findByEmployeeId(employeeId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<LeaveRequestResponse> getTeamRequests(Long directorId) {
        return leaveRequestRepository.findByEmployeeDirectorId(directorId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<LeaveRequestResponse> getAll() {
        return leaveRequestRepository.findAll().stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<CalendarEventResponse> getCalendarData(Long employeeId) {
        return leaveRequestRepository.findByEmployeeId(employeeId).stream()
                .map(lr -> CalendarEventResponse.builder()
                        .leaveRequestId(lr.getId())
                        .startDate(lr.getStartDate())
                        .endDate(lr.getEndDate())
                        .status(lr.getStatus())
                        .employeeName(lr.getEmployee().getFirstName() + " " + lr.getEmployee().getLastName())
                        .build())
                .collect(Collectors.toList());
    }

    private BigDecimal calculateWorkingDays(LocalDate start, LocalDate end) {
        // Get holidays in range
        List<LocalDate> holidays = publicHolidayRepository.findByDateBetween(start, end)
                .stream().map(PublicHoliday::getDate).collect(Collectors.toList());

        long days = start.datesUntil(end.plusDays(1))
                .filter(d -> d.getDayOfWeek() != DayOfWeek.SATURDAY
                        && d.getDayOfWeek() != DayOfWeek.SUNDAY
                        && !holidays.contains(d))
                .count();
        return BigDecimal.valueOf(days);
    }

    private void validateDates(LocalDate start, LocalDate end) {
        if (start.isAfter(end)) throw new BadRequestException("Start date must be before end date");
        if (start.isBefore(LocalDate.now())) throw new BadRequestException("Cannot request leave in the past");
    }

    private void validatePending(LeaveRequest lr) {
        if (lr.getStatus() != LeaveStatus.PENDING) {
            throw new BadRequestException("Leave request is not in PENDING state");
        }
    }

    private Employee findEmployee(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + id));
    }

    private LeaveRequest findRequest(Long id) {
        return leaveRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found: " + id));
    }

    public LeaveRequestResponse toResponse(LeaveRequest lr) {
        return LeaveRequestResponse.builder()
                .id(lr.getId())
                .employeeId(lr.getEmployee().getId())
                .employeeFullName(lr.getEmployee().getFirstName() + " " + lr.getEmployee().getLastName())
                .directorId(lr.getDirector() != null ? lr.getDirector().getId() : null)
                .directorFullName(lr.getDirector() != null
                        ? lr.getDirector().getFirstName() + " " + lr.getDirector().getLastName() : null)
                .startDate(lr.getStartDate())
                .endDate(lr.getEndDate())
                .totalDays(lr.getTotalDays())
                .status(lr.getStatus())
                .employeeNote(lr.getEmployeeNote())
                .rejectionReason(lr.getRejectionReason())
                .createdAt(lr.getCreatedAt())
                .updatedAt(lr.getUpdatedAt())
                .build();
    }
}
