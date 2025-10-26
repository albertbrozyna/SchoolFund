package org.app.springapp.dto.mealPlan;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.util.List;

public record MealPlanDTO (
        @NotBlank String name,
        String purpose,
        @NotNull LocalDate start,
        @NotEmpty Integer duration,
        List<MealPlanEntryDTO> mealPlanList
){
}
