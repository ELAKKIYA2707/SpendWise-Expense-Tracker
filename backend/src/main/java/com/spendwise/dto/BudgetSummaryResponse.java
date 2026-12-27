
package com.spendwise.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@Builder
public class BudgetSummaryResponse {

    private BigDecimal totalBudget;

    private BigDecimal totalSpent;

    private BigDecimal remaining;

    private double percentageUsed;

    private String status;

    private List<BudgetResponse> budgets;
}
