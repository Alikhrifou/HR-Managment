package com.ali.hrmanagement.service;

import com.ali.hrmanagement.dto.publicholiday.PublicHolidayRequest;
import com.ali.hrmanagement.dto.publicholiday.PublicHolidayResponse;
import com.ali.hrmanagement.entity.PublicHoliday;
import com.ali.hrmanagement.exception.ResourceNotFoundException;
import com.ali.hrmanagement.repository.PublicHolidayRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PublicHolidayService {

    @Autowired
    private PublicHolidayRepository publicHolidayRepository;

    public List<PublicHolidayResponse> getByYear(Integer year) {
        return publicHolidayRepository.findByYear(year).stream()
                .map(this::toResponse).collect(Collectors.toList());
    }

    public PublicHolidayResponse create(PublicHolidayRequest request) {
        PublicHoliday holiday = PublicHoliday.builder()
                .name(request.getName())
                .date(request.getDate())
                .year(request.getDate().getYear())
                .build();
        return toResponse(publicHolidayRepository.save(holiday));
    }

    public void delete(Long id) {
        if (!publicHolidayRepository.existsById(id)) {
            throw new ResourceNotFoundException("Public holiday not found: " + id);
        }
        publicHolidayRepository.deleteById(id);
    }

    private PublicHolidayResponse toResponse(PublicHoliday h) {
        return PublicHolidayResponse.builder()
                .id(h.getId())
                .name(h.getName())
                .date(h.getDate())
                .year(h.getYear())
                .build();
    }
}
