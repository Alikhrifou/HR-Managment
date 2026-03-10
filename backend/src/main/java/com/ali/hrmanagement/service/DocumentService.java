package com.ali.hrmanagement.service;

import com.ali.hrmanagement.dto.document.DocumentResponse;
import com.ali.hrmanagement.entity.Document;
import com.ali.hrmanagement.entity.Employee;
import com.ali.hrmanagement.entity.User;
import com.ali.hrmanagement.exception.ResourceNotFoundException;
import com.ali.hrmanagement.repository.DocumentRepository;
import com.ali.hrmanagement.repository.EmployeeRepository;
import com.ali.hrmanagement.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class DocumentService {

    @Value("${minio.bucket.documents:employee-documents}")
    private String documentsBucket;

    @Value("${minio.bucket.photos:profile-photos}")
    private String photosBucket;

    @Autowired
    private MinioService minioService;

    @Autowired
    private DocumentRepository documentRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private UserRepository userRepository;

    public DocumentResponse upload(Long employeeId, MultipartFile file, String docType, Long uploaderUserId) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));
        User uploader = userRepository.findById(uploaderUserId).orElse(null);

        String objectName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        try {
            minioService.uploadFile(documentsBucket, objectName, file.getInputStream(),
                    file.getSize(), file.getContentType());
        } catch (Exception e) {
            throw new RuntimeException("Failed to upload document", e);
        }

        Document doc = Document.builder()
                .employee(employee)
                .docType(docType)
                .fileName(file.getOriginalFilename())
                .fileUrl(documentsBucket + "/" + objectName)
                .uploadedBy(uploader)
                .build();
        return toResponse(documentRepository.save(doc));
    }

    public List<DocumentResponse> getDocuments(Long employeeId) {
        return documentRepository.findByEmployeeId(employeeId).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public String getDownloadUrl(Long docId) {
        Document doc = documentRepository.findById(docId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found: " + docId));
        // fileUrl is stored as "bucket/objectName"
        String[] parts = doc.getFileUrl().split("/", 2);
        return minioService.getPresignedUrl(parts[0], parts[1]);
    }

    public void delete(Long docId) {
        Document doc = documentRepository.findById(docId)
                .orElseThrow(() -> new ResourceNotFoundException("Document not found: " + docId));
        String[] parts = doc.getFileUrl().split("/", 2);
        minioService.deleteFile(parts[0], parts[1]);
        documentRepository.deleteById(docId);
    }

    public String uploadProfilePhoto(Long employeeId, MultipartFile file) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found: " + employeeId));

        String objectName = "employee-" + employeeId + "-" + UUID.randomUUID()
                + getExtension(file.getOriginalFilename());
        try {
            minioService.uploadFile(photosBucket, objectName, file.getInputStream(),
                    file.getSize(), file.getContentType());
        } catch (Exception e) {
            throw new RuntimeException("Failed to upload photo", e);
        }
        String photoUrl = photosBucket + "/" + objectName;
        employee.setProfilePhotoUrl(photoUrl);
        employeeRepository.save(employee);
        return minioService.getPresignedUrl(photosBucket, objectName);
    }

    private String getExtension(String filename) {
        if (filename == null || !filename.contains(".")) return "";
        return filename.substring(filename.lastIndexOf('.'));
    }

    private DocumentResponse toResponse(Document doc) {
        return DocumentResponse.builder()
                .id(doc.getId())
                .employeeId(doc.getEmployee().getId())
                .docType(doc.getDocType())
                .fileName(doc.getFileName())
                .fileUrl(doc.getFileUrl())
                .uploadedByName(doc.getUploadedBy() != null ? doc.getUploadedBy().getEmail() : null)
                .uploadedAt(doc.getUploadedAt())
                .build();
    }
}
