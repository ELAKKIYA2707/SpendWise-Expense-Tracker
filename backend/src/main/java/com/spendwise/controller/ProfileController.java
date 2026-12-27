
package com.spendwise.controller;

import com.spendwise.dto.ChangePasswordRequest;
import com.spendwise.dto.ProfileResponse;
import com.spendwise.dto.ProfileUpdateRequest;
import com.spendwise.security.CustomUserDetailsService;
import com.spendwise.security.JwtService;
import com.spendwise.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final UserService userService;
    private final CustomUserDetailsService userDetailsService;
    private final JwtService jwtService;

    @GetMapping
    public ProfileResponse getProfile(
            @AuthenticationPrincipal UserDetails userDetails
    ) {

        try {
            var user = userService.findByEmail(userDetails.getUsername());

            return ProfileResponse.from(user, null);

        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, exception.getMessage());
        }
    }

    @PutMapping
    public ProfileResponse updateProfile(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody ProfileUpdateRequest request
    ) {

        try {
            var user = userService.updateProfile(
                    userDetails.getUsername(),
                    request.getFullName(),
                    request.getEmail(),
                    request.getProfileImage()
            );

            UserDetails updatedDetails =
                    userDetailsService.loadUserByUsername(user.getEmail());

            String newToken =
                    jwtService.generateToken(updatedDetails);

            return ProfileResponse.from(user, newToken);

        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, exception.getMessage());
        }
    }

    @PutMapping("/password")
    public Map<String, String> changePassword(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody ChangePasswordRequest request
    ) {

        try {
            userService.changePassword(
                    userDetails.getUsername(),
                    request.getCurrentPassword(),
                    request.getNewPassword()
            );

            return Map.of(
                    "message", "Password changed successfully"
            );

        } catch (IllegalArgumentException exception) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, exception.getMessage());
        }
    }
}
