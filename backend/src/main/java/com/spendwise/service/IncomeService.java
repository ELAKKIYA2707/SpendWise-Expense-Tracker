package com.spendwise.service;

import com.spendwise.entity.Category;
import com.spendwise.entity.Income;
import com.spendwise.entity.User;
import com.spendwise.repository.CategoryRepository;
import com.spendwise.repository.IncomeRepository;
import com.spendwise.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class IncomeService {

    private final IncomeRepository incomeRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    @Transactional
    public Income addIncome(
            Long userId,
            Long categoryId,
            BigDecimal amount,
            String description,
            LocalDate incomeDate,
            String source,
            String notes) {

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Invalid income amount");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));

        if (category.getType() != Category.CategoryType.INCOME ||
                (category.getUser() != null &&
                 !category.getUser().getId().equals(userId))) {
            throw new IllegalArgumentException("Invalid income category");
        }

        Income income = Income.builder()
                .user(user)
                .category(category)
                .amount(amount)
                .description(description)
                .incomeDate(incomeDate)
                .source(source)
                .notes(notes)
                .build();

        return incomeRepository.save(income);
    }

    @Transactional(readOnly = true)
    public List<Income> getIncomes(Long userId) {
        return incomeRepository.findByUserIdOrderByIncomeDateDesc(userId);
    }

    @Transactional
    public void deleteIncome(Long userId, Long incomeId) {

        Income income = incomeRepository.findById(incomeId)
                .orElseThrow(() -> new IllegalArgumentException("Income not found"));

        if (!income.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Access denied");
        }

        incomeRepository.delete(income);
    }
}