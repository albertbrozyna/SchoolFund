package org.app.springapp.dto.child;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public record CreateChildRequest(
        @NotBlank(message = "Name is required")
        String firstName,
        @NotBlank(message = "Last name is required")
        String lastName,
        @NotNull(message = "Date of birth")
        LocalDate birthDate
) {}