package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.diet.AssignDietDTO;
import org.app.springapp.dto.diet.DietDTO;
import org.app.springapp.dto.diet.DietResponse;
import org.app.springapp.model.DietDay;
import org.app.springapp.model.Ingredient;
import org.app.springapp.model.Recipe;
import org.app.springapp.service.DietService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.app.springapp.dto.ShoppingListDTO;

import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RequestMapping("/api/v1/diet")
@RequiredArgsConstructor
@RestController
public class DietController {
    private final DietService dietService;

    @GetMapping("/public")
    public ResponseEntity<List<DietDTO>> getPublicDiets() {
        return ResponseEntity.status(HttpStatus.OK).body(dietService.getPublicDiets());
    }

    @GetMapping("/private")
    public ResponseEntity<List<DietDTO>> getPrivateDiets(@RequestParam String dietitianId) {
        return ResponseEntity.status(HttpStatus.OK).body(dietService.getDietsByDietitian(dietitianId));
    }

    @PostMapping("/add")
    public ResponseEntity<DietResponse> addDiet(@RequestBody DietDTO diet) {
        return ResponseEntity.status(HttpStatus.OK).body(dietService.addDiet(diet));
    }

    @PostMapping("/update")
    public ResponseEntity<DietDTO> updateDiet(@RequestBody DietDTO diet) {
        return ResponseEntity.status(HttpStatus.OK).body(dietService.updateDiet(diet));
    }

    @DeleteMapping("/delete/{dietID}")
    public ResponseEntity<DietResponse> deleteDiet(@PathVariable String dietID) {
        return ResponseEntity.status(HttpStatus.OK).body(dietService.deleteDiet(dietID));
    }

    @GetMapping("/get/{dietID}")
    public ResponseEntity<DietDTO> getDiet(@PathVariable String dietID) {
        return ResponseEntity.status(HttpStatus.OK).body(dietService.getByID(dietID));
    }

    @GetMapping("/public-except-my")
    public ResponseEntity<List<DietDTO>> getPublicDietsExcept(@RequestParam String dietitianId) {
        return ResponseEntity.status(HttpStatus.OK).body(dietService.getPublicDietsExcept(dietitianId));
    }

    @GetMapping("/meals-plan")
    public ResponseEntity<Map<LocalDate, DietDay>> getMealsPlanForUser(@RequestParam String dietitianId, String clientId) {
        return ResponseEntity.status(HttpStatus.OK).body(dietService.getMealsPlan(dietitianId, clientId));
    }

    @GetMapping("/meals-plan-client")
    public ResponseEntity<Map<LocalDate, DietDay>> getMealsPlanForClient(
            @RequestParam String clientId
    ) {
        return ResponseEntity.ok(dietService.getMealsPlanForClient(clientId));
    }

    @PutMapping("/update-day")
    public ResponseEntity<DietResponse> updateDay(
            @RequestParam String dietitianId,
            @RequestParam String clientId,
            @RequestParam String date,
            @RequestBody(required = false) Map<String, Recipe> dietDay
    ) {
        DietResponse resp = dietService.updateDay(dietitianId, clientId, date, dietDay);
        System.out.println("Hit");
        return ResponseEntity.ok(resp);
    }

    @PutMapping("/update-day-new-diet")
    public ResponseEntity<DietResponse> updateDayNewDiet(
            @RequestParam String dietitianId,
            @RequestParam String clientId,
            @RequestBody(required = false) Map<String, Recipe> dietDay
    ) {
        LocalDate today = LocalDate.now();
        DietResponse resp = dietService.updateDayNewDiet(dietitianId, clientId, today.toString(), dietDay);
        System.out.println("Hit");
        return ResponseEntity.ok(resp);
    }


    @GetMapping("/search")
    public ResponseEntity<List<DietDTO>> getProductsByName(@RequestParam String query) {
        return ResponseEntity.status(HttpStatus.OK).body(dietService.getProductsStartedWith(query));
    }


    @PostMapping("/assign-diet")
    public ResponseEntity<DietResponse> applyDietForClient(@RequestBody AssignDietDTO assignData) {
        return ResponseEntity.status(HttpStatus.OK).body(dietService.assignDietToClient(assignData.clientId(), assignData.dietitianId(), assignData.dietId(), assignData.startDate()));
    }

    @GetMapping("/shopping-list")
    public ResponseEntity<Map<String, Object>> getShoppingList(
            @RequestParam String clientId,
            @RequestParam String startDate,
            @RequestParam String endDate) {

        Map<String, Object> response = new HashMap<>();

        Map<LocalDate, List<Recipe>> dailyMeals = dietService.getDailyRecipes(clientId, startDate, endDate);
        List<Ingredient> weeklyIngredients = dietService.getWeeklyIngredientSummary(dailyMeals);

        response.put("dailyMeals", dailyMeals);
        response.put("weeklyIngredients", weeklyIngredients);

        return ResponseEntity.ok(response);
    }


}