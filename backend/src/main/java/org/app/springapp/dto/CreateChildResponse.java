package org.app.springapp.dto;

import java.time.LocalDate;

public record CreateChildResponse(String childId, String firstName, String lastName, String avatarUrl,
                                  LocalDate birthDate) {
}
