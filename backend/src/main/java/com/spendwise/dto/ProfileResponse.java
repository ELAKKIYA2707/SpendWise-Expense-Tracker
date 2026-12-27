
package com.spendwise.dto;

import com.spendwise.entity.User;
import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

@Getter
@Builder
public class ProfileResponse {

    private Long id;
    private String fullName;
    private String email;
    private String profileImage;
    private LocalDateTime createdAt;
    private String token;

    public static ProfileResponse from(User user, String token) {
        return ProfileResponse.builder()
                .id(user.getId())
                .fullName(user.getFullName())
                .email(user.getEmail())
                .profileImage(user.getProfileImage())
                .createdAt(user.getCreatedAt())
                .token(token)
                .build();
    }
}
