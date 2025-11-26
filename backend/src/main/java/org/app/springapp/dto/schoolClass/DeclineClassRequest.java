package org.app.springapp.dto.schoolClass;

import jakarta.validation.constraints.NotBlank;

public record DeclineClassRequest(
        @NotBlank(message = "Child ID is required")
        String childId,

        @NotBlank(message = "User ID (Treasurer) is required")
        String userId
) {}