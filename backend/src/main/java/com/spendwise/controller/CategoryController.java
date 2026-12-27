package com.spendwise.controller;

import com.spendwise.dto.CategoryRequest;
import com.spendwise.dto.CategoryResponse;
import com.spendwise.entity.Category;
import com.spendwise.entity.User;
import com.spendwise.repository.UserRepository;
import com.spendwise.service.CategoryService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/categories")
@RequiredArgsConstructor
public class CategoryController {

    private final CategoryService categoryService;
    private final UserRepository userRepository;

    private Long currentUserId(UserDetails details) {
        return userRepository.findByEmail(details.getUsername())
                .orElseThrow().getId();
    }

    @GetMapping
    public List<CategoryResponse> getCategories(
            @AuthenticationPrincipal UserDetails details) {

        return categoryService.getCategories(currentUserId(details))
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @PostMapping
    public CategoryResponse createCategory(
            @AuthenticationPrincipal UserDetails details,
            @Valid @RequestBody CategoryRequest request) {

        Category category = categoryService.createCategory(
                currentUserId(details),
                request.getName(),
                request.getIcon(),
                request.getColor(),
                request.getType()
        );

        return toResponse(category);
    }

    private CategoryResponse toResponse(Category category) {
        return CategoryResponse.builder()
                .id(category.getId())
                .name(category.getName())
                .icon(category.getIcon())
                .color(category.getColor())
                .type(category.getType())
                .build();
    }
}