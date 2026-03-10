package com.ali.hrmanagement.dto.employee;

import com.ali.hrmanagement.entity.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class EmployeeResponse {
    private Long id;
    private String employeeCode;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String position;
    private LocalDate hireDate;
    private BigDecimal salary;
    private EmploymentStatus status;
    private Long departmentId;
    private String departmentName;
    private Long directorId;
    private String directorName;
    private Long userId;
    private Role role;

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
    private String profilePhotoUrl;
    private LocalDateTime createdAt;
}
