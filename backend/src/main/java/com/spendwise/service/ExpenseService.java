
package com.spendwise.service;

import com.spendwise.entity.Category;
import com.spendwise.entity.Expense;
import com.spendwise.entity.User;
import com.spendwise.repository.CategoryRepository;
import com.spendwise.repository.ExpenseRepository;
import com.spendwise.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;

    private User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));
    }

    private Category getValidCategory(Long categoryId, Long userId) {

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Category not found"));

        if (category.getType() != Category.CategoryType.EXPENSE) {
            throw new IllegalArgumentException(
                    "Select an expense category");
        }

        if (category.getUser() != null &&
                !category.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException(
                    "Category does not belong to this user");
        }

        return category;
    }

    @Transactional
    public Expense addExpense(
            Long userId,
            Long categoryId,
            BigDecimal amount,
            String description,
            LocalDate expenseDate,
            String paymentMethod,
            String notes
    ) {

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException(
                    "Amount must be greater than zero");
        }

        if (description == null || description.isBlank()) {
            throw new IllegalArgumentException(
                    "Description is required");
        }

        User user = getUser(userId);
        Category category = getValidCategory(categoryId, userId);

        Expense expense = Expense.builder()
                .user(user)
                .category(category)
                .amount(amount)
                .description(description)
                .expenseDate(expenseDate)
                .paymentMethod(paymentMethod)
                .notes(notes)
                .build();

        return expenseRepository.save(expense);
    }

    @Transactional(readOnly = true)
    public List<Expense> getExpenses(Long userId) {
        return expenseRepository
                .findByUserIdOrderByExpenseDateDesc(userId);
    }

    @Transactional(readOnly = true)
    public List<Expense> getMonthlyExpenses(
            Long userId,
            int year,
            int month
    ) {
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());

        return expenseRepository.findByUserIdAndExpenseDateBetween(
                userId, start, end);
    }

    @Transactional
    public Expense updateExpense(
            Long userId,
            Long expenseId,
            Long categoryId,
            BigDecimal amount,
            String description,
            LocalDate expenseDate,
            String paymentMethod,
            String notes
    ) {

        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Expense not found"));

        if (!expense.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Access denied");
        }

        if (amount == null || amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Invalid amount");
        }

        expense.setCategory(getValidCategory(categoryId, userId));
        expense.setAmount(amount);
        expense.setDescription(description);
        expense.setExpenseDate(expenseDate);
        expense.setPaymentMethod(paymentMethod);
        expense.setNotes(notes);

        return expenseRepository.save(expense);
    }

    @Transactional
    public void deleteExpense(Long userId, Long expenseId) {

        Expense expense = expenseRepository.findById(expenseId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Expense not found"));

        if (!expense.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException("Access denied");
        }

        expenseRepository.delete(expense);
    }
}
