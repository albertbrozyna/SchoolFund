package org.app.springapp.service.impl;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.auth.AuthResponse;
import org.app.springapp.dto.auth.ChangePasswordRequest;
import org.app.springapp.dto.auth.LoginRequest;
import org.app.springapp.dto.auth.RegisterRequest;
import org.app.springapp.entity.Parent;
import org.app.springapp.entity.TokenBlacklist;
import org.app.springapp.exception.BadRequestException;
import org.app.springapp.exception.NotFoundException;
import org.app.springapp.repository.ParentRepository;
import org.app.springapp.repository.TokenBlacklistRepository;
import org.app.springapp.security.JwtTokenProvider;
import org.app.springapp.service.AuthService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {
    private final ParentRepository parentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;
    private final TokenBlacklistRepository tokenBlacklistRepository;

    @Override
    public AuthResponse register(RegisterRequest request) {
        if (parentRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new BadRequestException("Email already registered");
        }

        Parent parent = new Parent();
        parent.setId(UUID.randomUUID().toString());
        parent.setName(request.getName());
        parent.setEmail(request.getEmail());
        parent.setPassword(passwordEncoder.encode(request.getPassword()));
        parent.setDateOfBirth(request.getDateOfBirth());
        parent.setPhone(request.getPhone());
        parent.setBalance(0);
        parent.setIsAdmin(false);
        parent.setIsBlocked(false);
        parent.setCreatedAt(LocalDateTime.now());

        parentRepository.save(parent);

        String token = jwtTokenProvider.generateToken(parent.getEmail());

        return new AuthResponse(token, parent.getId(), false);
    }

    @Override
    public AuthResponse login(LoginRequest request) {
        Parent parent = parentRepository.findByEmail(request.getEmail())
            .orElseThrow(() -> new BadRequestException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), parent.getPassword())) {
            throw new BadRequestException("Invalid email or password");
        }

        String token = jwtTokenProvider.generateToken(parent.getEmail());

        return new AuthResponse(token, parent.getId(), Boolean.TRUE.equals(parent.getIsAdmin()));
    }

    @Override
    public Parent getMe(String email) {
        return parentRepository.findByEmail(email)
            .orElseThrow(() -> new NotFoundException("Parent not found with email: " + email));
    }

    @Override
    public void logout(String token) {
        if (!tokenBlacklistRepository.existsByToken(token)) {
            tokenBlacklistRepository.save(
                new TokenBlacklist(token, LocalDateTime.now())
            );
        }
    }

    @Override
    public void changePassword(String email, ChangePasswordRequest request) {
        Parent parent = parentRepository.findByEmail(email)
                .orElseThrow(() -> new BadRequestException("User not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), parent.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }

        if (request.getNewPassword().length() < 6) {
            throw new BadRequestException("New password must be at least 6 characters");
        }

        parent.setPassword(passwordEncoder.encode(request.getNewPassword()));
        parentRepository.save(parent);
    }

}
