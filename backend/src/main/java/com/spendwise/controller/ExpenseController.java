
package com.spendwise.controller;

import com.spendwise.dto.ExpenseRequest;
import com.spendwise.dto.ExpenseResponse;
import com.spendwise.entity.Expense;
import com.spendwise.repository.UserRepository;
import com.spendwise.service.ExpenseService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/expenses")
@RequiredArgsConstructor
public class ExpenseController {

    private final ExpenseService expenseService;
    private final UserRepository userRepository;

    private Long currentUserId(UserDetails details) {
        return userRepository.findByEmail(details.getUsername())
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"))
                .getId();
    }

    // Add Expense
    @PostMapping
    public ExpenseResponse addExpense(
            @AuthenticationPrincipal UserDetails details,
            @Valid @RequestBody ExpenseRequest request) {

        Expense expense = expenseService.addExpense(
                currentUserId(details),
                request.getCategoryId(),
                request.getAmount(),
                request.getDescription(),
                request.getExpenseDate(),
                request.getPaymentMethod(),
                request.getNotes()
        );

        return toResponse(expense);
    }

    // Get All Expenses
    @GetMapping
    @Transactional(readOnly = true)
    public List<ExpenseResponse> getExpenses(
            @AuthenticationPrincipal UserDetails details) {

        return expenseService.getExpenses(currentUserId(details))
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Get Monthly Expenses
    @GetMapping("/monthly")
    @Transactional(readOnly = true)
    public List<ExpenseResponse> getMonthlyExpenses(
            @AuthenticationPrincipal UserDetails details,
            @RequestParam int year,
            @RequestParam int month) {

        return expenseService.getMonthlyExpenses(
                        currentUserId(details),
                        year,
                        month
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Update Expense
    @PutMapping("/{id}")
    public ExpenseResponse updateExpense(
            @AuthenticationPrincipal UserDetails details,
            @PathVariable Long id,
            @Valid @RequestBody ExpenseRequest request) {

        Expense expense = expenseService.updateExpense(
                currentUserId(details),
                id,
                request.getCategoryId(),
                request.getAmount(),
                request.getDescription(),
                request.getExpenseDate(),
                request.getPaymentMethod(),
                request.getNotes()
        );

        return toResponse(expense);
    }

    // Delete Expense
    @DeleteMapping("/{id}")
    public String deleteExpense(
            @AuthenticationPrincipal UserDetails details,
            @PathVariable Long id) {

        expenseService.deleteExpense(currentUserId(details), id);

        return "Expense deleted successfully";
    }

    // Convert Entity to Response DTO
    private ExpenseResponse toResponse(Expense expense) {

        return ExpenseResponse.builder()
                .id(expense.getId())
                .amount(expense.getAmount())
                .description(expense.getDescription())
                .categoryName(expense.getCategory().getName())
                .categoryColor(expense.getCategory().getColor())
                .categoryIcon(expense.getCategory().getIcon())
                .expenseDate(expense.getExpenseDate())
                .paymentMethod(expense.getPaymentMethod())
                .notes(expense.getNotes())
                .build();
    }
}
