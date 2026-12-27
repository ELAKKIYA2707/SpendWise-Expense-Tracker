package com.spendwise.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Builder
public class ExpenseResponse {

    private Long id;
    private BigDecimal amount;
    private String description;
    private String categoryName;
    private String categoryColor;
    private String categoryIcon;
    private LocalDate expenseDate;
    private String paymentMethod;
    private String notes;
}