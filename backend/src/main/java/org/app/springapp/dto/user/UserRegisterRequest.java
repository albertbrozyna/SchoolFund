package org.app.springapp.dto.user;

import com.mongodb.lang.Nullable;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

import java.time.LocalDate;

public record UserRegisterRequest(
        @NotBlank String firstName,
        @NotBlank String lastName,
        @NotNull LocalDate dateOfBirth,
        @Nullable double weight,
        @Nullable double height,
        @NotBlank String gender,
        @Email @NotBlank String email,
        @Pattern(
                regexp = "^(Dietetic|Client)$",
                flags = Pattern.Flag.CASE_INSENSITIVE,
                message = "Role must be either 'Dietetic' or 'Client'"
        )
        @NotBlank String role,
        @NotBlank String password
) { }
