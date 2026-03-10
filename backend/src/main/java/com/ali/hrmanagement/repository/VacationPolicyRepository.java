package com.ali.hrmanagement.repository;

import com.ali.hrmanagement.entity.VacationPolicy;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VacationPolicyRepository extends JpaRepository<VacationPolicy, Long> {
    List<VacationPolicy> findByEmployeeId(Long employeeId);

    @Query("SELECT vp FROM VacationPolicy vp WHERE vp.employee.id = :employeeId ORDER BY vp.effectiveFrom DESC")
    Optional<VacationPolicy> findLatestByEmployeeId(Long employeeId);
}
