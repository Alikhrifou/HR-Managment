package com.ali.hrmanagement.repository;

import com.ali.hrmanagement.entity.LeaveRequest;
import com.ali.hrmanagement.entity.LeaveStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {

    List<LeaveRequest> findByEmployeeId(Long employeeId);

    List<LeaveRequest> findByDirectorId(Long directorId);

    List<LeaveRequest> findByStatus(LeaveStatus status);

    @Query("SELECT lr FROM LeaveRequest lr WHERE lr.employee.id = :employeeId AND lr.status IN :statuses")
    List<LeaveRequest> findByEmployeeIdAndStatusIn(Long employeeId, List<LeaveStatus> statuses);

    @Query("SELECT lr FROM LeaveRequest lr WHERE lr.director.id = :directorId AND lr.status = :status")
    List<LeaveRequest> findByDirectorIdAndStatus(Long directorId, LeaveStatus status);

    @Query("SELECT COUNT(lr) FROM LeaveRequest lr WHERE lr.status = :status AND lr.createdAt BETWEEN :start AND :end")
    long countByStatusAndCreatedAtBetween(LeaveStatus status, LocalDateTime start, LocalDateTime end);

    @Query("SELECT lr FROM LeaveRequest lr WHERE lr.startDate BETWEEN :start AND :end OR lr.endDate BETWEEN :start AND :end")
    List<LeaveRequest> findByDateRange(LocalDate start, LocalDate end);

    @Query("SELECT lr FROM LeaveRequest lr WHERE lr.employee.director.id = :directorId")
    List<LeaveRequest> findByEmployeeDirectorId(Long directorId);
}
