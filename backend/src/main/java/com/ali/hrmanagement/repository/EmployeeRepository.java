package com.ali.hrmanagement.repository;

import com.ali.hrmanagement.entity.Employee;
import com.ali.hrmanagement.entity.EmploymentStatus;
import com.ali.hrmanagement.entity.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    Optional<Employee> findByEmail(String email);
    Optional<Employee> findByEmployeeCode(String employeeCode);
    List<Employee> findByDepartmentId(Long departmentId);
    List<Employee> findByStatus(EmploymentStatus status);
    List<Employee> findByDirectorId(Long directorId);
    boolean existsByEmail(String email);
    boolean existsByEmployeeCode(String employeeCode);

    @Query("SELECT e FROM Employee e WHERE e.user.role = :role")
    List<Employee> findByUserRole(Role role);

    @Query("SELECT COUNT(e) FROM Employee e WHERE e.createdAt >= :since")
    long countByCreatedAtAfter(LocalDateTime since);

    Optional<Employee> findByUserId(Long userId);
}
