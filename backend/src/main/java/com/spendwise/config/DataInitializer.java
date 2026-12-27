package com.spendwise.config;

import com.spendwise.entity.Category;
import com.spendwise.repository.CategoryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@RequiredArgsConstructor
public class DataInitializer {

    @Bean
    CommandLineRunner initializeCategories(CategoryRepository repository) {
        return args -> {

            if (repository.count() > 0) {
                return;
            }

            add(repository, "Food", "utensils", "#F59E0B",
                    Category.CategoryType.EXPENSE);

            add(repository, "Transport", "car", "#3B82F6",
                    Category.CategoryType.EXPENSE);

            add(repository, "Shopping", "shopping-bag", "#EC4899",
                    Category.CategoryType.EXPENSE);

            add(repository, "Bills", "receipt", "#8B5CF6",
                    Category.CategoryType.EXPENSE);

            add(repository, "Health", "heart-pulse", "#EF4444",
                    Category.CategoryType.EXPENSE);

            add(repository, "Entertainment", "clapperboard", "#06B6D4",
                    Category.CategoryType.EXPENSE);

            add(repository, "Other", "wallet", "#64748B",
                    Category.CategoryType.EXPENSE);

            add(repository, "Salary", "briefcase", "#10B981",
                    Category.CategoryType.INCOME);

            add(repository, "Business", "building", "#6366F1",
                    Category.CategoryType.INCOME);

            add(repository, "Investment", "trending-up", "#14B8A6",
                    Category.CategoryType.INCOME);

            add(repository, "Other Income", "coins", "#F59E0B",
                    Category.CategoryType.INCOME);
        };
    }

    private void add(
            CategoryRepository repository,
            String name,
            String icon,
            String color,
            Category.CategoryType type) {

        repository.save(Category.builder()
                .name(name)
                .icon(icon)
                .color(color)
                .type(type)
                .build());
    }
}