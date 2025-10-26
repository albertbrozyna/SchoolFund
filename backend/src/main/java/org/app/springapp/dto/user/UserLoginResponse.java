package org.app.springapp.dto.user;


import org.app.springapp.common.enums.UserRole;

public record UserLoginResponse(
        String id,
        String message,
        String token,
        String name,
        String email,
        UserRole role
) {
}
