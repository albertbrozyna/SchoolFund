package org.app.springapp.dto.child;

import java.time.LocalDate;

public record CreateChildResponse(String childId, String firstName, String lastName, String avatarUrl,
                                  LocalDate birthDate) {
}
