package com.ali.hrmanagement.repository;

import com.ali.hrmanagement.entity.VacationBalance;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface VacationBalanceRepository extends JpaRepository<VacationBalance, Long> {
    Optional<VacationBalance> findByEmployeeIdAndYear(Long employeeId, Integer year);

    List<VacationBalance> findByEmployeeId(Long employeeId);

    @Query("SELECT vb FROM VacationBalance vb WHERE vb.remainingDays < :threshold AND vb.year = :year")
    List<VacationBalance> findByRemainingDaysLessThanAndYear(BigDecimal threshold, Integer year);
}
