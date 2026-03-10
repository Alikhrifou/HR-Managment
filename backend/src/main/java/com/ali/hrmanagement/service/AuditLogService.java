package com.ali.hrmanagement.service;

import com.ali.hrmanagement.entity.AuditLog;
import com.ali.hrmanagement.entity.User;
import com.ali.hrmanagement.repository.AuditLogRepository;
import com.ali.hrmanagement.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class AuditLogService {

    @Autowired
    private AuditLogRepository auditLogRepository;

    @Autowired
    private UserRepository userRepository;

    public void log(Long actorUserId, String action, String entityType, Long entityId, String details) {
        User actor = actorUserId != null
                ? userRepository.findById(actorUserId).orElse(null)
                : null;

        AuditLog log = AuditLog.builder()
                .actor(actor)
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .details(details)
                .build();

        auditLogRepository.save(log);
    }
}
