package com.spendwise.repository;

import com.spendwise.entity.Income;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;

public interface IncomeRepository extends JpaRepository<Income, Long> {

    List<Income> findByUserIdOrderByIncomeDateDesc(Long userId);

    List<Income> findByUserIdAndIncomeDateBetween(
            Long userId,
            LocalDate startDate,
            LocalDate endDate
    );

    long countByUserId(Long userId);
}