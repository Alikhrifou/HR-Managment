package com.ali.hrmanagement.controller;

import com.ali.hrmanagement.dto.document.DocumentResponse;
import com.ali.hrmanagement.repository.UserRepository;
import com.ali.hrmanagement.service.DocumentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/documents")
@Tag(name = "Documents", description = "Employee document management")
@SecurityRequirement(name = "Bearer Token")
public class DocumentController {

    @Autowired
    private DocumentService documentService;

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/upload/{employeeId}")
    @Operation(summary = "Upload a document for an employee")
    public ResponseEntity<DocumentResponse> upload(
            @PathVariable Long employeeId,
            @RequestParam("file") MultipartFile file,
            @RequestParam("docType") String docType,
            Authentication authentication) {
        Long uploaderUserId = resolveUserId(authentication);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(documentService.upload(employeeId, file, docType, uploaderUserId));
    }

    @GetMapping("/employee/{employeeId}")
    @Operation(summary = "Get all documents for an employee")
    public ResponseEntity<List<DocumentResponse>> getDocuments(@PathVariable Long employeeId) {
        return ResponseEntity.ok(documentService.getDocuments(employeeId));
    }

    @GetMapping("/{id}/download")
    @Operation(summary = "Get a presigned download URL for a document")
    public ResponseEntity<Map<String, String>> getDownloadUrl(@PathVariable Long id) {
        String url = documentService.getDownloadUrl(id);
        return ResponseEntity.ok(Map.of("url", url));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a document")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        documentService.delete(id);
        return ResponseEntity.noContent().build();
    }

    private Long resolveUserId(Authentication authentication) {
        String email = authentication.getName();
        return userRepository.findByEmail(email).map(u -> u.getId()).orElse(null);
    }
}
