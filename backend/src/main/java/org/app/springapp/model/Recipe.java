package org.app.springapp.model;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.app.springapp.dto.ingredient.IngredientDTO;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

@Document(collection = "recipes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Recipe {
    @Id
    private String recipeId;
    @NotBlank
    private String name;
    private String mealType;
    private float totalKcal;
    private float totalProtein;
    private float totalFats;
    private float totalCarbs;
    private List<Ingredient> ingredientList;
    private byte[] imageData;   // Image
    private String preparationSteps;
    private String imageUrl;
}
