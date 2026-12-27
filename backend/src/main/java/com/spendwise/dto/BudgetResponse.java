
package com.spendwise.dto;

import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
public class BudgetResponse {

    private Long id;

    private BigDecimal amount;

    private Integer month;

    private Integer year;

    private Long categoryId;

    private String categoryName;

    private BigDecimal spent;

    private BigDecimal remaining;

    private double percentageUsed;

    private String status;
}
