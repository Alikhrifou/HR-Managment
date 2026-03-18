package com.ali.hrmanagement.controller;

import com.ali.hrmanagement.dto.vacation.VacationBalanceResponse;
import com.ali.hrmanagement.dto.vacation.VacationPolicyRequest;
import com.ali.hrmanagement.service.VacationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/vacation")
@Tag(name = "Vacation", description = "Vacation balance and policy management")
@SecurityRequirement(name = "Bearer Token")
public class VacationController {

    private final VacationService vacationService;

    public VacationController(VacationService vacationService) {
        this.vacationService = vacationService;
    }

    @GetMapping("/balance/{employeeId}")
    @Operation(summary = "Get vacation balance for an employee")
    public ResponseEntity<VacationBalanceResponse> getBalance(
            @PathVariable Long employeeId,
            @RequestParam(required = false) Integer year) {
        return ResponseEntity.ok(vacationService.getBalance(employeeId, year));
    }

    @PostMapping("/policy")
    @Operation(summary = "Set vacation policy for an employee (DRH)")
    public ResponseEntity<Void> setPolicy(@Valid @RequestBody VacationPolicyRequest request) {
        vacationService.setPolicy(request);
        return ResponseEntity.ok().build();
    }
}
