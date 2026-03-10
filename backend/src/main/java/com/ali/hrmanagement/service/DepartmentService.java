package com.ali.hrmanagement.service;

import com.ali.hrmanagement.dto.department.DepartmentRequest;
import com.ali.hrmanagement.dto.department.DepartmentResponse;
import com.ali.hrmanagement.entity.Department;
import com.ali.hrmanagement.entity.Employee;
import com.ali.hrmanagement.exception.BadRequestException;
import com.ali.hrmanagement.exception.ResourceNotFoundException;
import com.ali.hrmanagement.repository.DepartmentRepository;
import com.ali.hrmanagement.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DepartmentService {

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    public List<DepartmentResponse> getAll() {
        return departmentRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public DepartmentResponse getById(Long id) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + id));
        return toResponse(dept);
    }

    public DepartmentResponse create(DepartmentRequest request) {
        if (departmentRepository.existsByName(request.getName())) {
            throw new BadRequestException("Department already exists: " + request.getName());
        }

        Department dept = Department.builder()
                .name(request.getName())
                .description(request.getDescription())
                .build();

        if (request.getManagerId() != null) {
            Employee manager = employeeRepository.findById(request.getManagerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + request.getManagerId()));
            dept.setManager(manager);
        }

        return toResponse(departmentRepository.save(dept));
    }

    public DepartmentResponse update(Long id, DepartmentRequest request) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Department not found with id: " + id));

        dept.setName(request.getName());
        dept.setDescription(request.getDescription());

        if (request.getManagerId() != null) {
            Employee manager = employeeRepository.findById(request.getManagerId())
                    .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + request.getManagerId()));
            dept.setManager(manager);
        }

        return toResponse(departmentRepository.save(dept));
    }

    public void delete(Long id) {
        if (!departmentRepository.existsById(id)) {
            throw new ResourceNotFoundException("Department not found with id: " + id);
        }
        departmentRepository.deleteById(id);
    }

    private DepartmentResponse toResponse(Department dept) {
        List<Employee> employees = employeeRepository.findByDepartmentId(dept.getId());
        String managerName = dept.getManager() != null
                ? dept.getManager().getFirstName() + " " + dept.getManager().getLastName()
                : null;
        return DepartmentResponse.builder()
                .id(dept.getId())
                .name(dept.getName())
                .description(dept.getDescription())
                .managerId(dept.getManager() != null ? dept.getManager().getId() : null)
                .managerName(managerName)
                .employeeCount(employees.size())
                .build();
    }
}
