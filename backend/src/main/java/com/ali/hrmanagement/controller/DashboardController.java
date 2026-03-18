package com.ali.hrmanagement.controller;

import com.ali.hrmanagement.dto.dashboard.DirectorDashboardResponse;
import com.ali.hrmanagement.dto.dashboard.DrhDashboardResponse;
import com.ali.hrmanagement.dto.dashboard.EmployeeDashboardResponse;
import com.ali.hrmanagement.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@Tag(name = "Dashboard", description = "Role-specific dashboard data")
@SecurityRequirement(name = "Bearer Token")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/drh")
    @Operation(summary = "DRH dashboard statistics")
    public ResponseEntity<DrhDashboardResponse> getDrhDashboard() {
        return ResponseEntity.ok(dashboardService.getDrhDashboard());
    }

    @GetMapping("/director/{directorId}")
    @Operation(summary = "Director dashboard for their team")
    public ResponseEntity<DirectorDashboardResponse> getDirectorDashboard(@PathVariable Long directorId) {
        return ResponseEntity.ok(dashboardService.getDirectorDashboard(directorId));
    }

    @GetMapping("/employee/{employeeId}")
    @Operation(summary = "Employee personal dashboard")
    public ResponseEntity<EmployeeDashboardResponse> getEmployeeDashboard(@PathVariable Long employeeId) {
        return ResponseEntity.ok(dashboardService.getEmployeeDashboard(employeeId));
    }
}
