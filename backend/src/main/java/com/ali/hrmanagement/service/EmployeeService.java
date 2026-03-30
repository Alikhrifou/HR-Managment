package com.ali.hrmanagement.service;

import com.ali.hrmanagement.dto.employee.EmployeeRequest;
import com.ali.hrmanagement.dto.employee.EmployeeResponse;
import com.ali.hrmanagement.entity.*;
import com.ali.hrmanagement.exception.BadRequestException;
import com.ali.hrmanagement.exception.ResourceNotFoundException;
import com.ali.hrmanagement.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class EmployeeService {

    @Autowired private EmployeeRepository employeeRepository;
    @Autowired private DepartmentRepository departmentRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private VacationPolicyRepository vacationPolicyRepository;
    @Autowired private PasswordEncoder passwordEncoder;
    @Autowired private EmailService emailService;
    @Autowired private AuditLogService auditLogService;
    @Autowired private MinioService minioService;

    public List<EmployeeResponse> getAll() {
        return employeeRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public EmployeeResponse getById(Long id) {
        return toResponse(findById(id));
    }

    public List<EmployeeResponse> getByDepartment(Long departmentId) {
        return employeeRepository.findByDepartmentId(departmentId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<EmployeeResponse> getByDirector(Long directorId) {
        return employeeRepository.findByDirectorId(directorId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public List<EmployeeResponse> getDirectors() {
        return employeeRepository.findByUserRole(Role.DIRECTOR).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    @Transactional
    public EmployeeResponse createWithOnboarding(EmployeeRequest request) {
        if (employeeRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already used: " + request.getEmail());
        }

        // Use HR-provided password or generate a temp one
        String tempPassword = (request.getInitialPassword() != null && !request.getInitialPassword().isBlank())
                ? request.getInitialPassword()
                : generateTempPassword();
        Role role = request.getRole() != null ? request.getRole() : Role.EMPLOYEE;

        // Create user account
        User user = User.builder()
                .email(request.getEmail())
                .password(passwordEncoder.encode(tempPassword))
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .role(role)
                .isActive(true)
                .forcePasswordChange(true)
                .build();
        userRepository.save(user);

        // Create employee profile
        Employee employee = buildEmployee(request);
        employee.setEmployeeCode(generateEmployeeCode());
        employee.setUser(user);

        if (request.getDepartmentId() != null) {
            Department dept = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
            employee.setDepartment(dept);
        }

        if (request.getDirectorId() != null) {
            Employee director = findById(request.getDirectorId());
            employee.setDirector(director);
        }

        Employee saved = employeeRepository.save(employee);

        // Set vacation policy
        int annualDays = request.getAnnualVacationDays() != null ? request.getAnnualVacationDays() : 18;
        VacationPolicy policy = VacationPolicy.builder()
                .employee(saved)
                .annualDays(annualDays)
                .effectiveFrom(saved.getStartDate() != null ? saved.getStartDate() : LocalDate.now())
                .build();
        vacationPolicyRepository.save(policy);

        // Send welcome email
        try {
            emailService.sendWelcomeEmail(saved, tempPassword);
        } catch (Exception e) {
            // Log but don't fail the whole operation
        }

        auditLogService.log(null, "EMPLOYEE_CREATED", "Employee", saved.getId(),
                "Created employee: " + saved.getFirstName() + " " + saved.getLastName());

        return toResponse(saved);
    }

    @Transactional
    public EmployeeResponse create(EmployeeRequest request) {
        return createWithOnboarding(request);
    }

    @Transactional
    public EmployeeResponse update(Long id, EmployeeRequest request) {
        Employee employee = findById(id);

        employee.setFirstName(request.getFirstName());
        employee.setLastName(request.getLastName());
        employee.setPhone(request.getPhone());
        employee.setPosition(request.getPosition());
        employee.setHireDate(request.getHireDate());
        employee.setSalary(request.getSalary());
        employee.setDateOfBirth(request.getDateOfBirth());
        employee.setNationality(request.getNationality());
        employee.setGender(request.getGender());
        employee.setMaritalStatus(request.getMaritalStatus());
        employee.setNationalIdNumber(request.getNationalIdNumber());
        employee.setPersonalEmail(request.getPersonalEmail());
        employee.setEmergencyContactName(request.getEmergencyContactName());
        employee.setEmergencyContactRelation(request.getEmergencyContactRelation());
        employee.setEmergencyContactPhone(request.getEmergencyContactPhone());
        employee.setContractType(request.getContractType());
        if (request.getStartDate() != null) employee.setStartDate(request.getStartDate());

        if (request.getStatus() != null) employee.setStatus(request.getStatus());

        if (request.getDepartmentId() != null) {
            Department dept = departmentRepository.findById(request.getDepartmentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Department not found"));
            employee.setDepartment(dept);
        }

        if (request.getDirectorId() != null) {
            Employee director = findById(request.getDirectorId());
            employee.setDirector(director);
        }

        return toResponse(employeeRepository.save(employee));
    }

    public void delete(Long id) {
        if (!employeeRepository.existsById(id)) {
            throw new ResourceNotFoundException("Employee not found with id: " + id);
        }
        employeeRepository.deleteById(id);
    }

    public void updateProfilePhoto(Long id, String photoUrl) {
        Employee employee = findById(id);
        employee.setProfilePhotoUrl(photoUrl);
        employeeRepository.save(employee);
    }

    private Employee findById(Long id) {
        return employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
    }

    private Employee buildEmployee(EmployeeRequest request) {
        return Employee.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .position(request.getPosition())
                .hireDate(request.getHireDate())
                .salary(request.getSalary())
                .status(request.getStatus() != null ? request.getStatus() : EmploymentStatus.ACTIVE)
                .dateOfBirth(request.getDateOfBirth())
                .nationality(request.getNationality())
                .gender(request.getGender())
                .maritalStatus(request.getMaritalStatus())
                .nationalIdNumber(request.getNationalIdNumber())
                .personalEmail(request.getPersonalEmail())
                .emergencyContactName(request.getEmergencyContactName())
                .emergencyContactRelation(request.getEmergencyContactRelation())
                .emergencyContactPhone(request.getEmergencyContactPhone())
                .contractType(request.getContractType())
                .startDate(request.getStartDate() != null ? request.getStartDate() : LocalDate.now())
                .build();
    }

    private String generateEmployeeCode() {
        return "EMP-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    private String generateTempPassword() {
        return UUID.randomUUID().toString().substring(0, 12);
    }

    public EmployeeResponse toResponse(Employee emp) {
        return EmployeeResponse.builder()
                .id(emp.getId())
                .employeeCode(emp.getEmployeeCode())
                .firstName(emp.getFirstName())
                .lastName(emp.getLastName())
                .email(emp.getEmail())
                .phone(emp.getPhone())
                .position(emp.getPosition())
                .hireDate(emp.getHireDate())
                .salary(emp.getSalary())
                .status(emp.getStatus())
                .departmentId(emp.getDepartment() != null ? emp.getDepartment().getId() : null)
                .departmentName(emp.getDepartment() != null ? emp.getDepartment().getName() : null)
                .directorId(emp.getDirector() != null ? emp.getDirector().getId() : null)
                .directorName(emp.getDirector() != null
                        ? emp.getDirector().getFirstName() + " " + emp.getDirector().getLastName() : null)
                .userId(emp.getUser() != null ? emp.getUser().getId() : null)
                .role(emp.getUser() != null ? emp.getUser().getRole() : null)
                .dateOfBirth(emp.getDateOfBirth())
                .nationality(emp.getNationality())
                .gender(emp.getGender())
                .maritalStatus(emp.getMaritalStatus())
                .nationalIdNumber(emp.getNationalIdNumber())
                .personalEmail(emp.getPersonalEmail())
                .emergencyContactName(emp.getEmergencyContactName())
                .emergencyContactRelation(emp.getEmergencyContactRelation())
                .emergencyContactPhone(emp.getEmergencyContactPhone())
                .contractType(emp.getContractType())
                .startDate(emp.getStartDate())
                .profilePhotoUrl(resolvePhotoUrl(emp.getProfilePhotoUrl()))
                .createdAt(emp.getCreatedAt())
                .build();
    }

    private String resolvePhotoUrl(String rawUrl) {
        if (rawUrl == null || !rawUrl.contains("/")) return rawUrl;
        int idx = rawUrl.indexOf('/');
        String bucket = rawUrl.substring(0, idx);
        String objectName = rawUrl.substring(idx + 1);
        try {
            return minioService.getPresignedUrl(bucket, objectName);
        } catch (Exception e) {
            return null;
        }
    }
}
