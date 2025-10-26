package org.app.springapp.controller;


import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.dietitian.DietitianResponse;
import org.app.springapp.dto.recipe.ProductDTO;
import org.app.springapp.dto.recipe.RecipeDTO;
import org.app.springapp.service.ProductService;
import org.app.springapp.service.RecipeService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;

@RestController
@RequestMapping("/api/recipe")
@RequiredArgsConstructor
public class RecipeController {

    private final RecipeService recipeService;

    @GetMapping("/get/all")
    public ResponseEntity<List<RecipeDTO>> getRecipes(){
        return ResponseEntity.status(HttpStatus.OK).body(recipeService.getAllRecipes());
    }

    @GetMapping("/details")
    public ResponseEntity<RecipeDTO>getDetails(@RequestParam String recipeID){
        return ResponseEntity.status(HttpStatus.OK).body(recipeService.getRecipeById(recipeID));
    }

    @DeleteMapping("/delete")
    public ResponseEntity<DietitianResponse> deleteRecipe(@RequestParam String recipeID) {
        return ResponseEntity.status(HttpStatus.OK).body( recipeService.deleteRecipe(recipeID));
    }

    @PutMapping("/update")
    public ResponseEntity<RecipeDTO> updateRecipe(@RequestBody RecipeDTO updatedRecipe) {
        return ResponseEntity.status(HttpStatus.OK).body(recipeService.modifyRecipe(updatedRecipe));
    }


    @PostMapping("/add")
    public ResponseEntity<RecipeDTO>addRecipe(@RequestBody RecipeDTO newRecipe){
        return ResponseEntity.status(HttpStatus.CREATED).body(recipeService.addRecipe(newRecipe));
    }

    @PostMapping("/{id}/uploadImage")
    public ResponseEntity<DietitianResponse> uploadImage(
            @PathVariable String id,
            @RequestParam("image") MultipartFile imageFile) {


        Path uploadPath = Paths.get("uploads/recipes/");
        // Check if image is not empty
        if (imageFile.isEmpty()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new DietitianResponse("Image is empty"));
        }

        try {
            // Ensure upload directory exists if not, create it
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            // Generate unique filename
            String filename = System.currentTimeMillis() + "-" + imageFile.getOriginalFilename();

            // Save file to disk
            Path filePath = uploadPath.resolve(filename);
            Files.copy(imageFile.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            System.out.println(filePath.toAbsolutePath());

            // Save the relative path or URL in MongoDB
            String imageUrl = "/uploads/recipes/" + filename;
            recipeService.updateRecipeImage(id, imageUrl);

            return ResponseEntity.ok(new DietitianResponse("Image uploaded successfully"));

        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new DietitianResponse("Error uploading file"));
        }
    }

    @GetMapping("/search")
    public ResponseEntity<List<RecipeDTO>> getRecipesByName(@RequestParam String query){
        return ResponseEntity.status(HttpStatus.OK).body(recipeService.getRecipesStartedWith(query));
    }

}
