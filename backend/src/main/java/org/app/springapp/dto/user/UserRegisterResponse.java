package org.app.springapp.dto.user;

public record UserRegisterResponse(
        String name,
        String lastName,
        String email,
        String message
) {
}
