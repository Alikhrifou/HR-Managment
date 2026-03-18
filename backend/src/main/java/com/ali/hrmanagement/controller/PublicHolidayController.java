package com.ali.hrmanagement.controller;

import com.ali.hrmanagement.dto.publicholiday.PublicHolidayRequest;
import com.ali.hrmanagement.dto.publicholiday.PublicHolidayResponse;
import com.ali.hrmanagement.service.PublicHolidayService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public-holidays")
@Tag(name = "Public Holidays", description = "Public holiday management")
@SecurityRequirement(name = "Bearer Token")
public class PublicHolidayController {

    private final PublicHolidayService publicHolidayService;

    public PublicHolidayController(PublicHolidayService publicHolidayService) {
        this.publicHolidayService = publicHolidayService;
    }

    @GetMapping
    @Operation(summary = "Get all public holidays by year")
    public ResponseEntity<List<PublicHolidayResponse>> getByYear(
            @RequestParam(required = false) Integer year) {
        if (year == null) year = java.time.LocalDate.now().getYear();
        return ResponseEntity.ok(publicHolidayService.getByYear(year));
    }

    @PostMapping
    @Operation(summary = "Create a public holiday (DRH)")
    public ResponseEntity<PublicHolidayResponse> create(@Valid @RequestBody PublicHolidayRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(publicHolidayService.create(request));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a public holiday (DRH)")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        publicHolidayService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
