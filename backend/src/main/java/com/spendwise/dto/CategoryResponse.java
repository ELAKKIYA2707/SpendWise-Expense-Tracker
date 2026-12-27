package com.spendwise.dto;

import com.spendwise.entity.Category;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CategoryResponse {

    private Long id;
    private String name;
    private String icon;
    private String color;
    private Category.CategoryType type;
}