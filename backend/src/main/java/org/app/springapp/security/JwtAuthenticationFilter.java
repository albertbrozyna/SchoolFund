package org.app.springapp.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.app.springapp.model.User;
import org.app.springapp.repository.TokenBlacklistRepository;
import org.app.springapp.service.UserService;
import org.springframework.context.annotation.Lazy; // Zmiana importu na Springowy
import org.springframework.lang.NonNull;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtTokenProvider jwtTokenProvider;

    @Lazy // Używamy org.springframework.context.annotation.Lazy aby uniknąć cyklu beans
    private final UserService userService;

    // POPRAWKA 1: Dodano 'final', aby @RequiredArgsConstructor zadziałał
    private final TokenBlacklistRepository tokenBlacklistRepository;

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {

        String authHeader = request.getHeader("Authorization");
        String token = null;

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            token = authHeader.substring(7);
        }

        // POPRAWKA 2 i 3: Sprawdzamy token tylko jeśli nie jest nullem
        // oraz używamy zmiennej 'token', a nie 'jwt'
        if (token != null) {

            // 1. Sprawdź Czarną Listę
            if (tokenBlacklistRepository.existsByToken(token)) {
                response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                return; // Przerywamy filtr, nie wpuszczamy dalej
            }

            // 2. Walidacja tokena i ustawienie kontekstu
            if (jwtTokenProvider.validateToken(token)) {
                String email = jwtTokenProvider.getEmailFromToken(token);
                User userDetails = userService.getUserByEmail(email); // Upewnij się, że masz tę metodę w UserService!

                UsernamePasswordAuthenticationToken authenticationToken = new UsernamePasswordAuthenticationToken(
                        userDetails, null, userDetails.getAuthorities()
                );
                authenticationToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(authenticationToken);
            }
        }

        filterChain.doFilter(request, response);
    }
}