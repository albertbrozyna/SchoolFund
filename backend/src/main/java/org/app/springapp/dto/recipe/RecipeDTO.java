package org.app.springapp.dto.recipe;

import jakarta.validation.constraints.NotBlank;
import org.app.springapp.model.Ingredient;

import java.util.List;

public record RecipeDTO(
        String recipeId,
        @NotBlank
        String name,
        @NotBlank
        String mealType,
        float totalKcal,
        float totalProtein,
        float totalFats,
        float totalCarbs,
        List<Ingredient> ingredientList,
        String preparationSteps,
        String imageUrl
) {
}
