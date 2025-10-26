package org.app.springapp.dto.client;

import org.app.springapp.model.Product;

import java.time.LocalDate;
import java.util.List;

public record ClientInfo(
        LocalDate dateOfBirth,
        String gender,
        String email,
        int age,
        double weight,
        double height,
        List<Product> allergies,
        String additionalInfo
) {
}
