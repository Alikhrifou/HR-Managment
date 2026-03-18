package com.ali.hrmanagement.controller;

import com.ali.hrmanagement.dto.auditlog.AuditLogResponse;
import com.ali.hrmanagement.entity.AuditLog;
import com.ali.hrmanagement.repository.AuditLogRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/audit-logs")
@Tag(name = "Audit Logs", description = "Audit log read access (DRH only)")
@SecurityRequirement(name = "Bearer Token")
public class AuditLogController {

    private final AuditLogRepository auditLogRepository;

    public AuditLogController(AuditLogRepository auditLogRepository) {
        this.auditLogRepository = auditLogRepository;
    }

    @GetMapping
    @Operation(summary = "Get all audit logs (paginated)")
    public ResponseEntity<Page<AuditLogResponse>> getAll(
            @PageableDefault(size = 20, sort = "createdAt") Pageable pageable) {
        Page<AuditLog> page = auditLogRepository.findAll(pageable);
        Page<AuditLogResponse> response = new PageImpl<>(
                page.getContent().stream().map(this::toResponse).collect(Collectors.toList()),
                pageable, page.getTotalElements());
        return ResponseEntity.ok(response);
    }

    private AuditLogResponse toResponse(AuditLog log) {
        return AuditLogResponse.builder()
                .id(log.getId())
                .actorEmail(log.getActor() != null ? log.getActor().getEmail() : "system")
                .action(log.getAction())
                .entityType(log.getEntityType())
                .entityId(log.getEntityId())
                .details(log.getDetails())
                .createdAt(log.getCreatedAt())
                .build();
    }
}
