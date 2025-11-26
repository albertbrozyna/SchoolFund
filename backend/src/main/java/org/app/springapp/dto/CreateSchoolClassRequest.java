package org.app.springapp.dto;

import jakarta.validation.constraints.NotBlank;

public record CreateSchoolClassRequest(
        @NotBlank(message = "Class name cannot be empty")
        String name
) {
}
