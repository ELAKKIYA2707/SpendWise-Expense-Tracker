
package com.spendwise.controller;

import com.spendwise.dto.BudgetRequest;
import com.spendwise.dto.BudgetResponse;
import com.spendwise.dto.BudgetSummaryResponse;
import com.spendwise.service.BudgetService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import com.spendwise.repository.UserRepository;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/budgets")
@RequiredArgsConstructor
public class BudgetController {

    private final BudgetService budgetService;
    private final UserRepository userRepository;

    private Long getCurrentUserId(UserDetails userDetails) {

        return userRepository.findByEmail(userDetails.getUsername())
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "User not found"
            ))
            .getId();
    }

    // Create or update a budget
    @PostMapping
    public BudgetResponse saveBudget(
        @Valid @RequestBody BudgetRequest request,
        @AuthenticationPrincipal UserDetails userDetails
    ) {

        Long userId = getCurrentUserId(userDetails);

        return budgetService.saveBudget(userId, request);
    }

    // Get budgets for a month
    @GetMapping
    public List<BudgetResponse> getBudgets(
        @RequestParam(required = false) Integer month,
        @RequestParam(required = false) Integer year,
        @AuthenticationPrincipal UserDetails userDetails
    ) {

        LocalDate today = LocalDate.now();

        int selectedMonth = month == null
            ? today.getMonthValue()
            : month;

        int selectedYear = year == null
            ? today.getYear()
            : year;

        Long userId = getCurrentUserId(userDetails);

        return budgetService.getBudgets(
            userId,
            selectedMonth,
            selectedYear
        );
    }

    // Get monthly budget summary
    @GetMapping("/summary")
    public BudgetSummaryResponse getBudgetSummary(
        @RequestParam(required = false) Integer month,
        @RequestParam(required = false) Integer year,
        @AuthenticationPrincipal UserDetails userDetails
    ) {

        LocalDate today = LocalDate.now();

        int selectedMonth = month == null
            ? today.getMonthValue()
            : month;

        int selectedYear = year == null
            ? today.getYear()
            : year;

        Long userId = getCurrentUserId(userDetails);

        return budgetService.getBudgetSummary(
            userId,
            selectedMonth,
            selectedYear
        );
    }

    // Delete a budget
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteBudget(
        @PathVariable Long id,
        @AuthenticationPrincipal UserDetails userDetails
    ) {

        Long userId = getCurrentUserId(userDetails);

        budgetService.deleteBudget(userId, id);
    }
}
