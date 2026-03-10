package com.ali.hrmanagement.repository;

import com.ali.hrmanagement.entity.NotificationRead;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface NotificationReadRepository extends JpaRepository<NotificationRead, Long> {
    Optional<NotificationRead> findByNotificationIdAndEmployeeId(Long notificationId, Long employeeId);

    long countByEmployeeIdAndIsReadFalse(Long employeeId);

    @Query("SELECT nr FROM NotificationRead nr WHERE nr.employee.id = :employeeId ORDER BY nr.notification.createdAt DESC")
    List<NotificationRead> findByEmployeeIdOrderByCreatedAtDesc(Long employeeId);
}
