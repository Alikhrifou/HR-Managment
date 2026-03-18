package com.ali.hrmanagement.controller;

import com.ali.hrmanagement.dto.document.DocumentResponse;
import com.ali.hrmanagement.dto.employee.EmployeeRequest;
import com.ali.hrmanagement.dto.employee.EmployeeResponse;
import com.ali.hrmanagement.dto.leave.LeaveRequestResponse;
import com.ali.hrmanagement.dto.vacation.VacationBalanceResponse;
import com.ali.hrmanagement.service.DocumentService;
import com.ali.hrmanagement.service.EmployeeService;
import com.ali.hrmanagement.service.LeaveRequestService;
import com.ali.hrmanagement.service.VacationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/employees")
@Tag(name = "Employees", description = "Employee management endpoints")
@SecurityRequirement(name = "Bearer Token")
public class EmployeeController {

    private final EmployeeService employeeService;
    private final VacationService vacationService;
    private final LeaveRequestService leaveRequestService;
    private final DocumentService documentService;

    public EmployeeController(EmployeeService employeeService, VacationService vacationService,
                              LeaveRequestService leaveRequestService, DocumentService documentService) {
        this.employeeService = employeeService;
        this.vacationService = vacationService;
        this.leaveRequestService = leaveRequestService;
        this.documentService = documentService;
    }

    @GetMapping
    @Operation(summary = "Get all employees")
    public ResponseEntity<List<EmployeeResponse>> getAll() {
        return ResponseEntity.ok(employeeService.getAll());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get employee by ID")
    public ResponseEntity<EmployeeResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(employeeService.getById(id));
    }

    @GetMapping("/department/{departmentId}")
    @Operation(summary = "Get employees by department")
    public ResponseEntity<List<EmployeeResponse>> getByDepartment(@PathVariable Long departmentId) {
        return ResponseEntity.ok(employeeService.getByDepartment(departmentId));
    }

    @GetMapping("/directors")
    @Operation(summary = "Get all directors")
    public ResponseEntity<List<EmployeeResponse>> getDirectors() {
        return ResponseEntity.ok(employeeService.getDirectors());
    }

    @PostMapping
    @Operation(summary = "Create a new employee (with onboarding)")
    public ResponseEntity<EmployeeResponse> create(@Valid @RequestBody EmployeeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(employeeService.createWithOnboarding(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Update an employee")
    public ResponseEntity<EmployeeResponse> update(@PathVariable Long id, @Valid @RequestBody EmployeeRequest request) {
        return ResponseEntity.ok(employeeService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete an employee")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        employeeService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/vacation-balance")
    @Operation(summary = "Get vacation balance for an employee")
    public ResponseEntity<VacationBalanceResponse> getVacationBalance(
            @PathVariable Long id,
            @RequestParam(required = false) Integer year) {
        return ResponseEntity.ok(vacationService.getBalance(id, year));
    }

    @GetMapping("/{id}/leave-history")
    @Operation(summary = "Get leave request history for an employee")
    public ResponseEntity<List<LeaveRequestResponse>> getLeaveHistory(@PathVariable Long id) {
        return ResponseEntity.ok(leaveRequestService.getMyRequests(id));
    }

    @PutMapping("/{id}/profile-photo")
    @Operation(summary = "Upload profile photo for an employee")
    public ResponseEntity<Map<String, String>> uploadProfilePhoto(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {
        String url = documentService.uploadProfilePhoto(id, file);
        return ResponseEntity.ok(Map.of("photoUrl", url));
    }

    @GetMapping("/{id}/documents")
    @Operation(summary = "Get documents for an employee")
    public ResponseEntity<List<DocumentResponse>> getDocuments(@PathVariable Long id) {
        return ResponseEntity.ok(documentService.getDocuments(id));
    }
}

