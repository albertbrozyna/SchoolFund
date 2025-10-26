package org.app.springapp.service;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.diet.DietDTO;
import org.app.springapp.dto.diet.DietResponse;
import org.app.springapp.exception.NotDieteticClientException;
import org.app.springapp.exception.UserNotExistsException;
import org.app.springapp.exception.diet.DietException;
import org.app.springapp.model.*;
import org.app.springapp.repository.DietRepository;
import org.app.springapp.repository.UserRepository;
import org.springframework.security.core.parameters.P;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.*;

@Service
@RequiredArgsConstructor
public class DietService {
    private final DietRepository dietRepository;
    private final UserRepository userRepository;

    public DietDTO mapDietToDto(Diet diet) {
        return DietDTO.builder()
                .id(diet.getId())
                .privateDiet(diet.getPrivateDiet())
                .name(diet.getName())
                .description(diet.getDescription())
                .dietitianId(diet.getDietitianId())
                .totalKcal(diet.getTotalKcal())
                .totalProtein(diet.getTotalProtein())
                .totalFats(diet.getTotalFats())
                .totalCarbs(diet.getTotalCarbs())
                .days(diet.getDays())
                .purpose(diet.getPurpose())
                .build();
    }

    public List<DietDTO> getPublicDiets() {
        List<Diet> publicDiets = dietRepository.findByPrivateDietFalse();

        List<DietDTO> dietDTOS = new ArrayList<>();

        for (Diet diet : publicDiets) {
            dietDTOS.add(mapDietToDto(diet));
        }

        return dietDTOS;
    }

    public List<DietDTO> getDietsByDietitian(String dietitianID) {
        List<Diet> publicDiets = dietRepository.findByDietitianId(dietitianID);

        List<DietDTO> dietDTOS = new ArrayList<>();

        for (Diet diet : publicDiets) {
            dietDTOS.add(mapDietToDto(diet));
        }

        return dietDTOS;
    }

    public Diet saveDiet(Diet diet) {
        return dietRepository.save(diet);
    }


    // Method to add diet
    public DietResponse addDiet(DietDTO diet) {
        Diet newDiet = Diet.builder().
                description(diet.description()).
                privateDiet(diet.privateDiet()).
                name(diet.name()).
                dietitianId(diet.dietitianId()).
                totalFats(diet.totalFats()).
                totalProtein(diet.totalProtein()).
                totalCarbs(diet.totalCarbs()).
                totalKcal(diet.totalKcal()).
                days(diet.days()).
                purpose(diet.purpose()).
                build();

        saveDiet(newDiet);

        return new DietResponse("Diet added successfully");
    }

    public DietResponse deleteDiet(String id) {
        Optional<Diet> diet = dietRepository.findById(id);

        if (diet.isEmpty()) {
            throw new DietException("Diet with this id doesn't exists");
        }

        dietRepository.delete(diet.get());

        return new DietResponse("Dieted deleted successfully");
    }

    public DietDTO updateDiet(DietDTO updatedDiet) {
        Optional<Diet> dietOpt = dietRepository.findById(updatedDiet.id());

        if (dietOpt.isEmpty()) {
            throw new DietException("Diet with this id doesn't exist");
        }

        Diet existingDiet = dietOpt.get();

        // Update fields
        existingDiet.setPrivateDiet(updatedDiet.privateDiet());
        existingDiet.setName(updatedDiet.name());
        existingDiet.setDietitianId(updatedDiet.dietitianId());
        existingDiet.setDescription(updatedDiet.description());
        existingDiet.setTotalKcal(updatedDiet.totalKcal());
        existingDiet.setTotalProtein(updatedDiet.totalProtein());
        existingDiet.setTotalFats(updatedDiet.totalFats());
        existingDiet.setTotalCarbs(updatedDiet.totalCarbs());
        existingDiet.setDays(updatedDiet.days());
        existingDiet.setPurpose(updatedDiet.purpose());

        // Save updated diet
        Diet saved = dietRepository.save(existingDiet);

        // Return mapped DTO
        return mapDietToDto(saved);
    }

    public DietDTO getByID(String dietID) {
        Diet existingDiet = dietRepository.findById(dietID)
                .orElseThrow(() -> new DietException("Diet with this id doesn't exist"));

        return mapDietToDto(existingDiet);
    }


    public void validateUsers(String dietitianId, String clientId) {
        User dietitian = userRepository.findPersonById(dietitianId);

        if (dietitian == null) {
            throw new UserNotExistsException("Dietitian with this id not exists");
        }

        User client = userRepository.findPersonById(clientId);

        if (client == null) {
            throw new UserNotExistsException("Client with this id not exists");
        }

        // Check the role
        if (client.getRole() != Role.CLIENT) {
            throw new UserNotExistsException("User is not a client.");
        }

        if (dietitian.getRole() != Role.DIETETIC) {
            throw new UserNotExistsException("Dietitian is not a client.");
        }
    }

    // Method do add diet to client
    public DietResponse assignDietToClient(String clientID, String dietitianID, String dietId, String startDate) {
        // Check if diet exist
        Optional<Diet> diet = dietRepository.findById(dietId);

        if (diet.isEmpty()) {
            throw new DietException("Diet with this ID doesn't exists.");
        }

        // Parse diet
        try {
            LocalDate parsedDate = LocalDate.parse(startDate);

            Map<LocalDate, DietDay> dietDays = new TreeMap<>();
            LocalDate dateWhenDietStart = parsedDate;

            for (DietDay d : diet.get().getDays()) {
                dietDays.put(dateWhenDietStart, d);
                dateWhenDietStart = dateWhenDietStart.plusDays(1);
            }

            return assignDietDaysToClient(clientID, dietitianID, dietDays);
        } catch (DateTimeParseException e) {
            throw new DietException("Incorrect diet start date");
        }
    }

    public DietResponse assignDietDaysToClient(String clientID, String dietitianID, Map<LocalDate, DietDay> diet) {
        // Check if client and dietitian exists
        validateUsers(dietitianID, clientID);

        User dietitian = userRepository.findPersonById(dietitianID);
        User client = userRepository.findPersonById(clientID);

        // Check if the client is assigned to dietitian
        if (!dietitian.getClientIds().contains(clientID)) {
            throw new NotDieteticClientException("This client is not assigned to this dietetic");
        }

        // Assign a diet
        Map<LocalDate, DietDay> clientDiet = client.getDiet();
        clientDiet.putAll(diet);
        client.setDiet(clientDiet);
        userRepository.save(client);

        return new DietResponse("New diet assigned to client successfully");
    }


    // Get public diets except this one
    public List<DietDTO> getPublicDietsExcept(String dietitianID) {
        List<Diet> publicDiets = dietRepository.findByPrivateDietFalseAndDietitianIdNot(dietitianID);
        List<DietDTO> dietDTOS = new ArrayList<>();

        for (Diet diet : publicDiets) {
            dietDTOS.add(mapDietToDto(diet));
        }

        return dietDTOS;
    }

    public Map<LocalDate, DietDay> getMealsPlan(String dietitianId, String clientId) {
        validateUsers(dietitianId, clientId);

        User user = userRepository.findPersonById(clientId);

        return user.getDiet();
    }

    public Map<LocalDate, DietDay> getMealsPlanForClient(String clientId) {
        User client = userRepository.findPersonById(clientId);

        if (client == null) {
            throw new UserNotExistsException("Client not found");
        }

        return client.getDiet();
    }

    public DietResponse updateDay(String dietitianId, String clientId, String date, Map<String, Recipe> dietDay) {
        validateUsers(dietitianId, clientId);
        // If diet day is empty then use threeMap
        if (dietDay == null) {
            dietDay = new TreeMap<>();
        }

        User user = userRepository.findPersonById(clientId);


        try {
            LocalDate dietDate = LocalDate.parse(date);
            user.getDiet().put(dietDate, new DietDay(dietDay));
            userRepository.save(user);
        } catch (DateTimeParseException e) {
            throw new DietException("Invalid date format. Expected format: yyyy-MM-dd");
        }

        return new DietResponse("Day updated successfully");
    }

    public DietResponse updateDayNewDiet(String dietitianId, String clientId, String date, Map<String, Recipe> dietDay) {
        validateUsers(dietitianId, clientId);
        // If diet day is empty then use threeMap
        if (dietDay == null) {
            dietDay = new TreeMap<>();
        }

        User user = userRepository.findPersonById(clientId);


        try {
            LocalDate dietDate = LocalDate.parse(date);
            user.getDiet().put(dietDate, new DietDay(dietDay));
            userRepository.save(user);
        } catch (DateTimeParseException e) {
            throw new DietException("Invalid date format. Expected format: yyyy-MM-dd");
        }

        return new DietResponse("Day updated successfully");
    }

    public List<DietDTO> getProductsStartedWith(String query) {
        List<Diet> diets = dietRepository.findByNameContainingIgnoreCase(query);

        List<DietDTO> dietDTOS = new ArrayList<>();

        for (Diet d : diets) {
            dietDTOS.add(mapDietToDto(d));
        }
        return dietDTOS;
    }

    public void clearAllDiets() {
        dietRepository.deleteAll();
    }

    public long countRecords() {
        return dietRepository.count();
    }

    public Map<LocalDate, List<Recipe>> getDailyRecipes(String clientId, String startDate, String endDate) {
        User user = userRepository.findPersonById(clientId);
        if (user == null) throw new UserNotExistsException("User doesn't exist");

        LocalDate start = LocalDate.parse(startDate);
        LocalDate end = LocalDate.parse(endDate);
        Map<LocalDate, DietDay> diet = user.getDiet();

        Map<LocalDate, List<Recipe>> result = new TreeMap<>();

        for (LocalDate date = start; !date.isAfter(end); date = date.plusDays(1)) {
            DietDay day = diet.get(date);
            if (day != null) {
                List<Recipe> recipes = new ArrayList<>(day.getRecipes().values());
                result.put(date, recipes);
            }
        }

        return result;
    }

    public List<Ingredient> getWeeklyIngredientSummary(Map<LocalDate, List<Recipe>> dailyMeals) {
        Map<String, Ingredient> summary = new HashMap<>();

        for (List<Recipe> recipes : dailyMeals.values()) {
            for (Recipe recipe : recipes) {
                for (Ingredient i : recipe.getIngredientList()) {
                    String key = i.getProduct().getName() + "|" + i.getUnit();

                    summary.compute(key, (k, existing) -> {
                        if (existing == null) {
                            return new Ingredient(i.getProduct(), i.getQuantity(), i.getUnit());
                        }
                        existing.setQuantity(existing.getQuantity() + i.getQuantity());
                        return existing;
                    });
                }
            }
        }

        return new ArrayList<>(summary.values());
    }

}
