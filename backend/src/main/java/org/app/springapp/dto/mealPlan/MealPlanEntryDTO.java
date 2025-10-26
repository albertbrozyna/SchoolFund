package org.app.springapp.dto.mealPlan;

import jakarta.validation.constraints.NotNull;
import org.app.springapp.dto.recipe.RecipeDTO;

import java.time.LocalDate;

public record MealPlanEntryDTO(
        @NotNull RecipeDTO recipe,
        @NotNull LocalDate date
){}