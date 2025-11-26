package org.app.springapp.dto;

public record UserSearchResponse(
        String userId,
        String firstName,
        String lastName,
        String email,
        String avatarUrl
) {}