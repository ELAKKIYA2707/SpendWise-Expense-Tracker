package com.spendwise.dto;

import com.spendwise.entity.Category;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CategoryRequest {

    @NotBlank
    private String name;

    private String icon;
    private String color;

    @NotNull
    private Category.CategoryType type;
}