package org.app.springapp.repository;

import org.app.springapp.model.Recipe;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface TransactionRepository extends MongoRepository<Recipe, String> {
    Optional<Recipe> findRecipeByName(String recipeName);
    Optional<Recipe> findRecipeByRecipeId(String recipeId);

    List<Recipe> findByNameContainingIgnoreCase(String name);
}
