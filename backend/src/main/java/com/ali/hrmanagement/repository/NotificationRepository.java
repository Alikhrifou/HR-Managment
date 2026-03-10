package com.ali.hrmanagement.repository;

import com.ali.hrmanagement.entity.Notification;
import com.ali.hrmanagement.entity.NotificationTargetType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findBySenderId(Long senderId);
    List<Notification> findByTargetTypeOrderByCreatedAtDesc(NotificationTargetType targetType);
    List<Notification> findByTargetTypeAndTargetIdOrderByCreatedAtDesc(NotificationTargetType targetType, Long targetId);
}
