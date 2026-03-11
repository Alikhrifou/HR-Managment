package com.ali.hrmanagement.entity;

import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "vacation_balances",
       uniqueConstraints = @UniqueConstraint(columnNames = {"employee_id", "year"}))
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@ToString(exclude = {"employee"})
@EqualsAndHashCode(of = "id")
public class VacationBalance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;

    @Column(nullable = false)
    private Integer year;

    @Builder.Default
    @Column(nullable = false, precision = 6, scale = 2)
    private BigDecimal accruedDays = BigDecimal.ZERO;

    @Builder.Default
    @Column(nullable = false, precision = 6, scale = 2)
    private BigDecimal usedDays = BigDecimal.ZERO;

    @Builder.Default
    @Column(nullable = false, precision = 6, scale = 2)
    private BigDecimal remainingDays = BigDecimal.ZERO;

    private LocalDateTime lastUpdated;

    @PrePersist
    @PreUpdate
    protected void onUpdate() {
        lastUpdated = LocalDateTime.now();
    }
}
