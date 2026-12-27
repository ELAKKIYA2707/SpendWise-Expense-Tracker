package com.spendwise.controller;

import com.spendwise.dto.DashboardSummaryResponse;
import com.spendwise.repository.UserRepository;
import com.spendwise.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;
    private final UserRepository userRepository;

    @GetMapping("/summary")
    public DashboardSummaryResponse getSummary(
            @AuthenticationPrincipal UserDetails details) {

        Long userId = userRepository.findByEmail(details.getUsername())
                .orElseThrow().getId();

        return dashboardService.getSummary(userId);
    }
}