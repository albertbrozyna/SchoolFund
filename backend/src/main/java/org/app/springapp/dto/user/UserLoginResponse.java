package org.app.springapp.dto.user;


public record UserLoginResponse(
        String id,
        String message,
        String token,
        String name,
        String email,
        Role role
) {
}
