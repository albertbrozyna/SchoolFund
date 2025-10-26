package org.app.springapp.dto.dietitian;

public record DietitianUserResponse(
        String id,
        String firstName,
        String lastName,
        int age,
        double height,
        double weight
) { }
