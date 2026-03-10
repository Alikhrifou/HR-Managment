package com.ali.hrmanagement.dto.publicholiday;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PublicHolidayResponse {
    private Long id;
    private String name;
    private LocalDate date;
    private Integer year;
}
