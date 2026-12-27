
package com.spendwise.service;

import com.spendwise.entity.Category;
import com.spendwise.entity.User;
import com.spendwise.repository.CategoryRepository;
import com.spendwise.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<Category> getCategories(Long userId) {
        return categoryRepository.findByUserIsNullOrUserId(userId);
    }

    public Category createCategory(
            Long userId,
            String name,
            String icon,
            String color,
            Category.CategoryType type
    ) {
        User user = userRepository.findById(userId)
                .orElseThrow(() ->
                        new IllegalArgumentException("User not found"));

        Category category = Category.builder()
                .name(name)
                .icon(icon)
                .color(color)
                .type(type)
                .user(user)
                .build();

        return categoryRepository.save(category);
    }

    public void deleteCategory(Long userId, Long categoryId) {

        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() ->
                        new IllegalArgumentException("Category not found"));

        if (category.getUser() == null ||
                !category.getUser().getId().equals(userId)) {
            throw new IllegalArgumentException(
                    "You cannot delete this category");
        }

        categoryRepository.delete(category);
    }
}
