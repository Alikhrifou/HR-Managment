package com.ali.hrmanagement.scheduler;

import com.ali.hrmanagement.service.VacationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class VacationAccrualScheduler {

    @Autowired
    private VacationService vacationService;

    // Runs at midnight on the 1st of every month
    @Scheduled(cron = "0 0 0 1 * *")
    public void runMonthlyAccrual() {
        vacationService.processMonthlyAccrual();
    }
}
