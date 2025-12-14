package org.app.springapp.service;

import org.app.springapp.dto.auth.AuthResponse;
import org.app.springapp.dto.auth.ChangePasswordRequest;
import org.app.springapp.dto.auth.LoginRequest;
import org.app.springapp.dto.auth.RegisterRequest;
import org.app.springapp.entity.Parent;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    Parent getMe(String email);
    void logout(String token);
    void changePassword(String email, ChangePasswordRequest request);
}
