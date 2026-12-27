
package com.spendwise.service;

import com.spendwise.dto.BudgetRequest;
import com.spendwise.dto.BudgetResponse;
import com.spendwise.dto.BudgetSummaryResponse;

import com.spendwise.entity.Budget;
import com.spendwise.entity.Category;
import com.spendwise.entity.Category.CategoryType;
import com.spendwise.entity.Expense;
import com.spendwise.entity.User;

import com.spendwise.repository.BudgetRepository;
import com.spendwise.repository.CategoryRepository;
import com.spendwise.repository.ExpenseRepository;
import com.spendwise.repository.UserRepository;

import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

@Service
@RequiredArgsConstructor
@Transactional
public class BudgetService {

    private final BudgetRepository budgetRepository;
    private final ExpenseRepository expenseRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    // Create or update a budget
    public BudgetResponse saveBudget(Long userId, BudgetRequest request) {

        if (request.getAmount() == null ||
            request.getAmount().compareTo(BigDecimal.ZERO) <= 0) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Budget amount must be greater than zero"
            );
        }

        if (request.getMonth() == null ||
            request.getMonth() < 1 ||
            request.getMonth() > 12) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Month must be between 1 and 12"
            );
        }

        if (request.getYear() == null ||
            request.getYear() < 2000 ||
            request.getYear() > 2100) {

            throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Invalid budget year"
            );
        }

        User user = userRepository.findById(userId)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "User not found"
            ));

        Category category = null;

        // Validate selected category
        if (request.getCategoryId() != null) {

            category = categoryRepository.findById(
                request.getCategoryId()
            ).orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Category not found"
            ));

            if (category.getType() != CategoryType.EXPENSE) {
                throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Budgets can only be created for expense categories"
                );
            }

            if (category.getUser() != null &&
                !category.getUser().getId().equals(userId)) {

                throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "You cannot create a budget for another user's category"
                );
            }
        }

        // Find existing budget for the same month and category
        List<Budget> existingBudgets =
            budgetRepository.findByUserIdAndMonthAndYear(
                userId,
                request.getMonth(),
                request.getYear()
            );

        final Long selectedCategoryId =
            category == null ? null : category.getId();

        Budget budget = existingBudgets.stream()
            .filter(existing -> {

                Long existingCategoryId =
                    existing.getCategory() == null
                        ? null
                        : existing.getCategory().getId();

                return Objects.equals(
                    existingCategoryId,
                    selectedCategoryId
                );
            })
            .findFirst()
            .orElseGet(Budget::new);

        budget.setUser(user);
        budget.setCategory(category);
        budget.setAmount(request.getAmount());
        budget.setMonth(request.getMonth());
        budget.setYear(request.getYear());

        Budget savedBudget = budgetRepository.save(budget);

        return buildBudgetResponse(savedBudget, userId);
    }

    // Get all budgets for a particular month
    @Transactional(readOnly = true)
    public List<BudgetResponse> getBudgets(
        Long userId,
        Integer month,
        Integer year
    ) {

        List<Budget> budgets =
            budgetRepository.findByUserIdAndMonthAndYear(
                userId,
                month,
                year
            );

        List<BudgetResponse> responses = new ArrayList<>();

        for (Budget budget : budgets) {
            responses.add(buildBudgetResponse(budget, userId));
        }

        return responses;
    }

    // Get monthly budget summary
    @Transactional(readOnly = true)
    public BudgetSummaryResponse getBudgetSummary(
        Long userId,
        Integer month,
        Integer year
    ) {

        List<BudgetResponse> budgets =
            getBudgets(userId, month, year);

        boolean hasOverallBudget = budgets.stream()
            .anyMatch(budget -> budget.getCategoryId() == null);

        BigDecimal totalBudget = BigDecimal.ZERO;
        BigDecimal totalSpent = BigDecimal.ZERO;

        for (BudgetResponse budget : budgets) {

            if (hasOverallBudget) {

                // Use only the overall budget to avoid double-counting.
                if (budget.getCategoryId() == null) {
                    totalBudget = budget.getAmount();
                    totalSpent = budget.getSpent();
                    break;
                }

            } else {

                // No overall budget: add category budgets.
                totalBudget = totalBudget.add(budget.getAmount());
                totalSpent = totalSpent.add(budget.getSpent());
            }
        }

        BigDecimal remaining = totalBudget.subtract(totalSpent);

        double percentage = totalBudget.compareTo(BigDecimal.ZERO) > 0
            ? totalSpent.multiply(BigDecimal.valueOf(100))
                .divide(
                    totalBudget,
                    2,
                    RoundingMode.HALF_UP
                )
                .doubleValue()
            : 0;

        return BudgetSummaryResponse.builder()
            .totalBudget(totalBudget)
            .totalSpent(totalSpent)
            .remaining(remaining)
            .percentageUsed(percentage)
            .status(getStatus(percentage))
            .budgets(budgets)
            .build();
    }

    // Delete a budget
    public void deleteBudget(Long userId, Long budgetId) {

        Budget budget = budgetRepository.findByIdAndUserId(
            budgetId,
            userId
        ).orElseThrow(() -> new ResponseStatusException(
            HttpStatus.NOT_FOUND,
            "Budget not found"
        ));

        budgetRepository.delete(budget);
    }

    // Calculate individual budget spending
    private BudgetResponse buildBudgetResponse(
        Budget budget,
        Long userId
    ) {

        LocalDate startDate = LocalDate.of(
            budget.getYear(),
            budget.getMonth(),
            1
        );

        LocalDate endDate = startDate.withDayOfMonth(
            startDate.lengthOfMonth()
        );

        List<Expense> expenses =
            expenseRepository.findByUserIdAndExpenseDateBetween(
                userId,
                startDate,
                endDate
            );

        BigDecimal spent = expenses.stream()
            .filter(expense -> {

                // Overall monthly budget
                if (budget.getCategory() == null) {
                    return true;
                }

                // Category-specific budget
                return expense.getCategory() != null &&
                    expense.getCategory().getId().equals(
                        budget.getCategory().getId()
                    );
            })
            .map(Expense::getAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal remaining = budget.getAmount().subtract(spent);

        double percentage = spent.multiply(BigDecimal.valueOf(100))
            .divide(
                budget.getAmount(),
                2,
                RoundingMode.HALF_UP
            )
            .doubleValue();

        return BudgetResponse.builder()
            .id(budget.getId())
            .amount(budget.getAmount())
            .month(budget.getMonth())
            .year(budget.getYear())
            .categoryId(
                budget.getCategory() == null
                    ? null
                    : budget.getCategory().getId()
            )
            .categoryName(
                budget.getCategory() == null
                    ? "Overall Monthly Budget"
                    : budget.getCategory().getName()
            )
            .spent(spent)
            .remaining(remaining)
            .percentageUsed(percentage)
            .status(getStatus(percentage))
            .build();
    }

    // Spending alert status
    private String getStatus(double percentage) {

        if (percentage >= 100) {
            return "EXCEEDED";
        }

        if (percentage >= 80) {
            return "WARNING";
        }

        return "SAFE";
    }
}
