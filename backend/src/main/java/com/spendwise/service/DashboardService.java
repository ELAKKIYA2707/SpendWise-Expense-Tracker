package com.spendwise.service;

import com.spendwise.dto.DashboardSummaryResponse;
import com.spendwise.repository.ExpenseRepository;
import com.spendwise.repository.IncomeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final ExpenseRepository expenseRepository;
    private final IncomeRepository incomeRepository;

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary(Long userId) {

        BigDecimal totalIncome = incomeRepository
                .findByUserIdOrderByIncomeDateDesc(userId)
                .stream()
                .map(income -> income.getAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalExpenses = expenseRepository
                .findByUserIdOrderByExpenseDateDesc(userId)
                .stream()
                .map(expense -> expense.getAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return DashboardSummaryResponse.builder()
                .totalIncome(totalIncome)
                .totalExpenses(totalExpenses)
                .balance(totalIncome.subtract(totalExpenses))
                .totalExpenseCount(
                        expenseRepository.findByUserId(userId).size())
                .totalIncomeCount(incomeRepository.countByUserId(userId))
                .build();
    }
}