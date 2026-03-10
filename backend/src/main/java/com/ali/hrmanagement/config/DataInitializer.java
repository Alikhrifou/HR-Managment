package com.ali.hrmanagement.config;

import com.ali.hrmanagement.entity.*;
import com.ali.hrmanagement.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired private UserRepository userRepository;
    @Autowired private EmployeeRepository employeeRepository;
    @Autowired private DepartmentRepository departmentRepository;
    @Autowired private VacationPolicyRepository vacationPolicyRepository;
    @Autowired private VacationBalanceRepository vacationBalanceRepository;
    @Autowired private PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        // Only seed if no users exist
        if (userRepository.count() > 0) return;

        String encodedPassword = passwordEncoder.encode("Password123");

        // --- DRH (full access admin) ---
        User drhUser = userRepository.save(User.builder()
                .email("drh@hr.com")
                .password(encodedPassword)
                .firstName("Sarah")
                .lastName("Martin")
                .role(Role.DRH)
                .isActive(true)
                .forcePasswordChange(false)
                .build());

        Department hrDept = departmentRepository.save(Department.builder()
                .name("Human Resources")
                .description("HR & People Operations")
                .build());

        Department engineeringDept = departmentRepository.save(Department.builder()
                .name("Engineering")
                .description("Software Development")
                .build());

        Department salesDept = departmentRepository.save(Department.builder()
                .name("Sales")
                .description("Sales & Business Development")
                .build());

        Employee drhEmployee = employeeRepository.save(Employee.builder()
                .employeeCode("EMP-DRH001")
                .firstName("Sarah")
                .lastName("Martin")
                .email("drh@hr.com")
                .phone("+33 6 10 00 00 01")
                .position("HR Director")
                .hireDate(LocalDate.of(2020, 1, 15))
                .startDate(LocalDate.of(2020, 1, 15))
                .salary(new BigDecimal("7500.00"))
                .status(EmploymentStatus.ACTIVE)
                .contractType(ContractType.CDI)
                .nationality("French")
                .gender(Gender.FEMALE)
                .department(hrDept)
                .user(drhUser)
                .build());

        seedVacationData(drhEmployee, 22);

        // --- DIRECTOR ---
        User directorUser = userRepository.save(User.builder()
                .email("director@hr.com")
                .password(encodedPassword)
                .firstName("James")
                .lastName("Wilson")
                .role(Role.DIRECTOR)
                .isActive(true)
                .forcePasswordChange(false)
                .build());

        Employee directorEmployee = employeeRepository.save(Employee.builder()
                .employeeCode("EMP-DIR001")
                .firstName("James")
                .lastName("Wilson")
                .email("director@hr.com")
                .phone("+33 6 10 00 00 02")
                .position("Engineering Manager")
                .hireDate(LocalDate.of(2021, 3, 1))
                .startDate(LocalDate.of(2021, 3, 1))
                .salary(new BigDecimal("6500.00"))
                .status(EmploymentStatus.ACTIVE)
                .contractType(ContractType.CDI)
                .nationality("British")
                .gender(Gender.MALE)
                .department(engineeringDept)
                .user(directorUser)
                .build());

        seedVacationData(directorEmployee, 22);

        // Update engineering dept manager
        engineeringDept.setManager(directorEmployee);
        departmentRepository.save(engineeringDept);

        // --- EMPLOYEE ---
        User employeeUser = userRepository.save(User.builder()
                .email("employee@hr.com")
                .password(encodedPassword)
                .firstName("Lucas")
                .lastName("Dupont")
                .role(Role.EMPLOYEE)
                .isActive(true)
                .forcePasswordChange(false)
                .build());

        Employee employee = employeeRepository.save(Employee.builder()
                .employeeCode("EMP-001")
                .firstName("Lucas")
                .lastName("Dupont")
                .email("employee@hr.com")
                .phone("+33 6 10 00 00 03")
                .position("Software Engineer")
                .hireDate(LocalDate.of(2023, 6, 1))
                .startDate(LocalDate.of(2023, 6, 1))
                .salary(new BigDecimal("4500.00"))
                .status(EmploymentStatus.ACTIVE)
                .contractType(ContractType.CDI)
                .nationality("French")
                .gender(Gender.MALE)
                .department(engineeringDept)
                .director(directorEmployee)
                .user(employeeUser)
                .build());

        seedVacationData(employee, 18);

        // --- Extra employees for demo data ---
        User emp2User = userRepository.save(User.builder()
                .email("alice@hr.com")
                .password(encodedPassword)
                .firstName("Alice")
                .lastName("Bernard")
                .role(Role.EMPLOYEE)
                .isActive(true)
                .forcePasswordChange(false)
                .build());

        Employee emp2 = employeeRepository.save(Employee.builder()
                .employeeCode("EMP-002")
                .firstName("Alice")
                .lastName("Bernard")
                .email("alice@hr.com")
                .phone("+33 6 10 00 00 04")
                .position("Frontend Developer")
                .hireDate(LocalDate.of(2022, 9, 15))
                .startDate(LocalDate.of(2022, 9, 15))
                .salary(new BigDecimal("4800.00"))
                .status(EmploymentStatus.ACTIVE)
                .contractType(ContractType.CDI)
                .nationality("French")
                .gender(Gender.FEMALE)
                .department(engineeringDept)
                .director(directorEmployee)
                .user(emp2User)
                .build());

        seedVacationData(emp2, 18);

        User emp3User = userRepository.save(User.builder()
                .email("marc@hr.com")
                .password(encodedPassword)
                .firstName("Marc")
                .lastName("Leclerc")
                .role(Role.EMPLOYEE)
                .isActive(true)
                .forcePasswordChange(false)
                .build());

        Employee emp3 = employeeRepository.save(Employee.builder()
                .employeeCode("EMP-003")
                .firstName("Marc")
                .lastName("Leclerc")
                .email("marc@hr.com")
                .phone("+33 6 10 00 00 05")
                .position("Sales Representative")
                .hireDate(LocalDate.of(2023, 1, 10))
                .startDate(LocalDate.of(2023, 1, 10))
                .salary(new BigDecimal("3800.00"))
                .status(EmploymentStatus.ACTIVE)
                .contractType(ContractType.CDD)
                .nationality("French")
                .gender(Gender.MALE)
                .department(salesDept)
                .user(emp3User)
                .build());

        seedVacationData(emp3, 18);

        System.out.println("✅ Seed data created successfully.");
        System.out.println("   DRH:      drh@hr.com      / Password123");
        System.out.println("   Director: director@hr.com / Password123");
        System.out.println("   Employee: employee@hr.com / Password123");
    }

    private void seedVacationData(Employee employee, int annualDays) {
        vacationPolicyRepository.save(VacationPolicy.builder()
                .employee(employee)
                .annualDays(annualDays)
                .effectiveFrom(employee.getStartDate())
                .build());

        int currentYear = LocalDate.now().getYear();
        vacationBalanceRepository.save(VacationBalance.builder()
                .employee(employee)
                .year(currentYear)
                .accruedDays(new BigDecimal("8.00"))
                .usedDays(new BigDecimal("2.00"))
                .remainingDays(new BigDecimal("6.00"))
                .build());
    }
}
