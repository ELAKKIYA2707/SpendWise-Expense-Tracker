
package com.spendwise.controller;

import com.spendwise.dto.IncomeRequest;
import com.spendwise.dto.IncomeResponse;
import com.spendwise.entity.Income;
import com.spendwise.repository.UserRepository;
import com.spendwise.service.IncomeService;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/incomes")
@RequiredArgsConstructor
public class IncomeController {

    private final IncomeService incomeService;
    private final UserRepository userRepository;

    private Long currentUserId(UserDetails details) {
        return userRepository.findByEmail(details.getUsername())
                .orElseThrow(() -> new IllegalArgumentException("User not found"))
                .getId();
    }

    @PostMapping
    public IncomeResponse addIncome(
            @AuthenticationPrincipal UserDetails details,
            @Valid @RequestBody IncomeRequest request) {

        Income income = incomeService.addIncome(
                currentUserId(details),
                request.getCategoryId(),
                request.getAmount(),
                request.getDescription(),
                request.getIncomeDate(),
                request.getSource(),
                request.getNotes()
        );

        return toResponse(income);
    }

    @GetMapping
    @Transactional(readOnly = true)
    public List<IncomeResponse> getIncomes(
            @AuthenticationPrincipal UserDetails details) {

        return incomeService.getIncomes(currentUserId(details))
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @DeleteMapping("/{id}")
    public String deleteIncome(
            @AuthenticationPrincipal UserDetails details,
            @PathVariable Long id) {

        incomeService.deleteIncome(currentUserId(details), id);

        return "Income deleted successfully";
    }

    private IncomeResponse toResponse(Income income) {

        return IncomeResponse.builder()
                .id(income.getId())
                .amount(income.getAmount())
                .description(income.getDescription())
                .categoryName(income.getCategory().getName())
                .incomeDate(income.getIncomeDate())
                .source(income.getSource())
                .notes(income.getNotes())
                .build();
    }
}
