package org.app.springapp.controller;


import lombok.RequiredArgsConstructor;

import org.app.springapp.service.TransactionService;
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
public class BankAccountController {


//
//    @PostMapping("/add")
//    public ResponseEntity<RecipeDTO>addRecipe(@RequestBody RecipeDTO newRecipe){
//        return ResponseEntity.status(HttpStatus.CREATED).body(recipeService.addRecipe(newRecipe));
//    }
//
//    @PostMapping("/{id}/uploadImage")
//    public ResponseEntity<DietitianResponse> uploadImage(
//            @PathVariable String id,
//            @RequestParam("image") MultipartFile imageFile) {
//
//
//        Path uploadPath = Paths.get("uploads/recipes/");
//        // Check if image is not empty
//        if (imageFile.isEmpty()) {
//            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(new DietitianResponse("Image is empty"));
//        }
//
//        try {
//            // Ensure upload directory exists if not, create it
//            if (!Files.exists(uploadPath)) {
//                Files.createDirectories(uploadPath);
//            }
//
//            // Generate unique filename
//            String filename = System.currentTimeMillis() + "-" + imageFile.getOriginalFilename();
//
//            // Save file to disk
//            Path filePath = uploadPath.resolve(filename);
//            Files.copy(imageFile.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
//
//            System.out.println(filePath.toAbsolutePath());
//
//            // Save the relative path or URL in MongoDB
//            String imageUrl = "/uploads/recipes/" + filename;
//            recipeService.updateRecipeImage(id, imageUrl);
//
//            return ResponseEntity.ok(new DietitianResponse("Image uploaded successfully"));
//
//        } catch (Exception e) {
//            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(new DietitianResponse("Error uploading file"));
//        }
//    }



}
