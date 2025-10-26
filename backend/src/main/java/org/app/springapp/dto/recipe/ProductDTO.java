package org.app.springapp.dto.recipe;

public record ProductDTO(
        String productID,
        String name,
        String category,
        float kcalPerKg,
        float fatsPerKg,
        float carbsPerKg,
        float proteinsPerKg
) {
}
