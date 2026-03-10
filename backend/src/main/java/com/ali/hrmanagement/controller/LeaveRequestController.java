package com.ali.hrmanagement.controller;

import com.ali.hrmanagement.dto.leave.CalendarEventResponse;
import com.ali.hrmanagement.dto.leave.LeaveRejectRequest;
import com.ali.hrmanagement.dto.leave.LeaveRequestCreate;
import com.ali.hrmanagement.dto.leave.LeaveRequestResponse;
import com.ali.hrmanagement.repository.EmployeeRepository;
import com.ali.hrmanagement.service.LeaveRequestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leave-requests")
@Tag(name = "Leave Requests", description = "Vacation and leave request management")
@SecurityRequirement(name = "Bearer Token")
public class LeaveRequestController {

    @Autowired
    private LeaveRequestService leaveRequestService;

    @Autowired
    private EmployeeRepository employeeRepository;

    @PostMapping("/employee/{employeeId}")
    @Operation(summary = "Create a leave request")
    public ResponseEntity<LeaveRequestResponse> create(
            @PathVariable Long employeeId,
            @Valid @RequestBody LeaveRequestCreate request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(leaveRequestService.create(employeeId, request));
    }

    @GetMapping("/my/{employeeId}")
    @Operation(summary = "Get my leave requests")
    public ResponseEntity<List<LeaveRequestResponse>> getMyRequests(@PathVariable Long employeeId) {
        return ResponseEntity.ok(leaveRequestService.getMyRequests(employeeId));
    }

    @GetMapping("/team/{directorId}")
    @Operation(summary = "Get team leave requests (Director)")
    public ResponseEntity<List<LeaveRequestResponse>> getTeamRequests(@PathVariable Long directorId) {
        return ResponseEntity.ok(leaveRequestService.getTeamRequests(directorId));
    }

    @GetMapping
    @Operation(summary = "Get all leave requests (DRH)")
    public ResponseEntity<List<LeaveRequestResponse>> getAll() {
        return ResponseEntity.ok(leaveRequestService.getAll());
    }

    @GetMapping("/calendar/{employeeId}")
    @Operation(summary = "Get calendar events for employee")
    public ResponseEntity<List<CalendarEventResponse>> getCalendar(@PathVariable Long employeeId) {
        return ResponseEntity.ok(leaveRequestService.getCalendarData(employeeId));
    }

    @PutMapping("/{id}/approve")
    @Operation(summary = "Approve a leave request (Director/DRH)")
    public ResponseEntity<LeaveRequestResponse> approve(
            @PathVariable Long id, Authentication authentication) {
        Long directorUserId = resolveUserId(authentication);
        return ResponseEntity.ok(leaveRequestService.approve(id, directorUserId));
    }

    @PutMapping("/{id}/reject")
    @Operation(summary = "Reject a leave request (Director/DRH)")
    public ResponseEntity<LeaveRequestResponse> reject(
            @PathVariable Long id,
            @Valid @RequestBody LeaveRejectRequest rejectRequest,
            Authentication authentication) {
        Long directorUserId = resolveUserId(authentication);
        return ResponseEntity.ok(leaveRequestService.reject(id, directorUserId, rejectRequest));
    }

    @DeleteMapping("/{id}/cancel")
    @Operation(summary = "Cancel a leave request (Employee)")
    public ResponseEntity<Void> cancel(@PathVariable Long id, @RequestParam Long employeeId) {
        leaveRequestService.cancel(id, employeeId);
        return ResponseEntity.noContent().build();
    }

    private Long resolveUserId(Authentication authentication) {
        String email = authentication.getName();
        return employeeRepository.findAll().stream()
                .filter(e -> e.getUser() != null && email.equals(e.getUser().getEmail()))
                .map(e -> e.getUser().getId())
                .findFirst()
                .orElse(null);
    }
}
