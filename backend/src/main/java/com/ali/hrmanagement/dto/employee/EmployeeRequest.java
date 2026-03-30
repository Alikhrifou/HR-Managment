package com.ali.hrmanagement.dto.employee;

import com.ali.hrmanagement.entity.*;
import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class EmployeeRequest {

    @NotBlank(message = "First name is required")
    private String firstName;

    @NotBlank(message = "Last name is required")
    private String lastName;

    @NotBlank(message = "Email is required")
    @Email(message = "Invalid email format")
    private String email;

    private String phone;
    private String position;
    private LocalDate hireDate;

    @DecimalMin(value = "0.0", inclusive = false, message = "Salary must be positive")
    private BigDecimal salary;

    private EmploymentStatus status;
    private Long departmentId;
    private Long directorId;

    // Extended profile
    private LocalDate dateOfBirth;
    private String nationality;
    private Gender gender;
    private MaritalStatus maritalStatus;
    private String nationalIdNumber;
    private String personalEmail;
    private String emergencyContactName;
    private String emergencyContactRelation;
    private String emergencyContactPhone;
    private ContractType contractType;
    private LocalDate startDate;

    // For onboarding: assign role
    private Role role;

    // Initial password set by HR (optional — auto-generated if blank)
    private String initialPassword;

    // Vacation policy
    private Integer annualVacationDays;
}
