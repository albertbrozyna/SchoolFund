package org.app.springapp.controller;

import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.user.UserLoginResponse;
import org.app.springapp.dto.user.UserLoginRequest;
import org.app.springapp.dto.user.UserRegisterRequest;
import org.app.springapp.dto.user.UserRegisterResponse;
import org.app.springapp.model.User;
import org.app.springapp.security.JwtTokenProvider;
import org.app.springapp.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;


import java.util.List;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final PasswordEncoder passwordEncoder;
    private final UserService userService;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuthenticationProvider authenticationProvider;

//    @PostMapping("/register")
//    public ResponseEntity<UserRegisterResponse> registerPerson(@Valid @RequestBody UserRegisterRequest registerRequest) {
//        UserRegisterResponse userRegisterResponse = userService.registerUser(registerRequest);
//
//        return ResponseEntity
//                .status(HttpStatus.CREATED) // or HttpStatus.OK if you prefer
//                .body(userRegisterResponse);
//    }

//    @PostMapping("/login")
//    public ResponseEntity<UserLoginResponse> loginUser(
//            @Valid @RequestBody UserLoginRequest loginRequest,
//            HttpServletResponse response
//    ) {
//        UserLoginResponse userLoginResponse = userService.checkUserCredentials(loginRequest);
//
//        Cookie cookie = new Cookie("jwt", userLoginResponse.token());
//        cookie.setHttpOnly(true);
//        cookie.setPath("/");
//        cookie.setMaxAge(86400);
//        response.addCookie(cookie);
//
//        return ResponseEntity.status(HttpStatus.OK).body(userLoginResponse);
//    }
}
