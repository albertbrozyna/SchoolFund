package org.app.springapp.dto.ingredient;

import jakarta.validation.constraints.NotNull;

public record IngredientDTO(
        @NotNull
        Product product,

        @NotNull
        Float quantity,

        @NotNull
        Unit unit
) {
}
