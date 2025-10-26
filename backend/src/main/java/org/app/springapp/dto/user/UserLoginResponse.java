package org.app.springapp.dto.user;


import org.app.springapp.model.Role;

public record UserLoginResponse(
        String id,
        String message,
        String token,
        String name,
        String email,
        Role role
) {
}
