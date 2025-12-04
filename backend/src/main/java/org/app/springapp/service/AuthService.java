package org.app.springapp.service;

import org.app.springapp.dto.auth.AuthResponse;
import org.app.springapp.dto.auth.LoginRequest;
import org.app.springapp.dto.auth.RegisterRequest;

public interface AuthService {
    AuthResponse register(RegisterRequest request);
    AuthResponse login(LoginRequest request);
    void logout(String token);
}
