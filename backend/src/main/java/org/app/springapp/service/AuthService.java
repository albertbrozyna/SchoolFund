package org.app.springapp.service;

import lombok.RequiredArgsConstructor;
import org.app.springapp.common.enums.UserRole;
import org.app.springapp.dto.user.UserLoginRequest;
import org.app.springapp.dto.user.UserLoginResponse;
import org.app.springapp.dto.user.UserRegisterRequest;
import org.app.springapp.dto.user.UserRegisterResponse;
import org.app.springapp.exception.user.UserAlreadyExistException;
import org.app.springapp.exception.user.UserNotFoundException;
import org.app.springapp.model.User;
import org.app.springapp.repository.UserRepository;
import org.app.springapp.security.JwtTokenProvider;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;
@Service
@RequiredArgsConstructor
public class AuthService {
    private final UserRepository userRepository;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationProvider authenticationProvider;
    private final PasswordEncoder passwordEncoder;

    //  Register a user
    public UserRegisterResponse registerUser(UserRegisterRequest registerRequest) {
        // Check if user exists with this email
        Optional<User> existingUser = userRepository.findByEmail(registerRequest.email());

        if (existingUser.isPresent()) {
            throw new UserAlreadyExistException("User with this email " + registerRequest.email() + " already exist.");
        }

        User user = User.builder().firstName(registerRequest.firstName()).
                lastName(registerRequest.lastName()).dateOfBirth(registerRequest.dateOfBirth()).role(UserRole.PARENT).email(registerRequest.email()).password(passwordEncoder.encode(registerRequest.password())).build();

        userRepository.save(user);

        return new UserRegisterResponse(
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                "Person registered successfully!"
        );
    }

    public UserLoginResponse checkUserCredentials(UserLoginRequest userLoginRequest) {
        Authentication authentication = authenticationProvider.authenticate(
                new UsernamePasswordAuthenticationToken(
                        userLoginRequest.email(),
                        userLoginRequest.password()
                )
        );

        User user = userRepository.findByEmail(userLoginRequest.email())
                .orElseThrow(() -> new UserNotFoundException("User with email " + userLoginRequest.email() + " was not found."));

        String token = jwtTokenProvider.generateToken(user.getEmail());

        return new UserLoginResponse(
                user.getId(),
                "Login successful",
                token,
                user.getFirstName(),
                user.getEmail()
        );
    }
}
