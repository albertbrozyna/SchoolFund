package org.app.springapp.dto.child;

import java.time.LocalDate;

public record UpdateChildRequest(
        String firstName,
        String lastName,
        LocalDate birthDate
) {}