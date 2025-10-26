package org.app.springapp.config;

import lombok.RequiredArgsConstructor;
import org.app.springapp.model.*;
import org.app.springapp.service.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.Collections;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class  DataInitializer implements CommandLineRunner {
    private final UserService userService;
    private final PasswordEncoder passwordEncoder;
    private final RecipeService recipeService;
    private final ProductService productService;
    private final ClientReportService clientReportService;
    private final DietService dietService;

    @Override
    public void run(String... args) throws Exception {


        dietService.clearAllDiets();
        userService.deleteAllPersons();
        recipeService.clearAllRecipes();


        if(userService.countRecords() == 0){
            User person1 = new User("Jakub","Bak", LocalDate.of(2002, 4, 30), 85.5, 183.2, "Male","bakjakub@gmail.com","Client",  passwordEncoder.encode("bb"));
            User person2 = new User("Albert","Brozyna", LocalDate.of(2005, 7, 30), 84, 192.3, "Male","brozynaalbert@gmail.com","Dietetic", passwordEncoder.encode("bb"));

            User person3 = new User("Rafal","Szkopik", LocalDate.of(2003, 4, 25), 0, 180, "Male","szkopikrafal@gmail.com","Client", passwordEncoder.encode("bb"));
            User person4 = new User("Zbysław","Ciszek", LocalDate.of(1999,12,12),45, 150.5,"Male","zb@gmail.com","Client", passwordEncoder.encode("bb"));


            User savedUser1 = userService.saveUser(person1);
            User savedUser2 = userService.saveUser(person2);
            User savedUser3 = userService.saveUser(person3);
            User savedUser4 =userService.saveUser(person4);
            person2.assignClientToDietitian(person1.getId());

            userService.updateUser(person2);

            ClientReport report1 = ClientReport.builder()
                    .clientId(savedUser1.getId())
                    .date(LocalDateTime.of(2023, 10, 15, 12, 23))
                    .weightKg(85.5)
                    .waistCm(92.0)
                    .hipsCm(105.0)
                    .thighCm(58.0)
                    .armCm(32.5)
                    .bellyCm(95.0)
                    .dietMood("Feeling energetic but craving sweets in the evenings")
                    .photoUrls(Collections.emptyList())
                    .build();

            ClientReport report2 = ClientReport.builder()
                    .clientId(savedUser1.getId())
                    .date(LocalDateTime.of(2024, 10, 11, 12, 23))
                    .weightKg(85.5)
                    .waistCm(92.0)
                    .hipsCm(106.0)
                    .thighCm(58.0)
                    .armCm(32.5)
                    .bellyCm(95.0)
                    .dietMood("Feeling energetic but craving sweets in the evenings")
                    .photoUrls(Collections.emptyList())
                    .build();

            clientReportService.deleteAll();

            ClientReport report = clientReportService.saveReport(report1);
            clientReportService.saveReport(report2);
            System.out.println("report id: " + report.getId());

            // Saving recipes

            // --- Products ---
            Product apple = Product.builder()
                    .name("Apple")
                    .category("Fruit")
                    .kcalPerKg(520.0f)
                    .fatsPerKg(0.2f)
                    .carbsPerKg(140.0f)
                    .proteinsPerKg(2.0f)
                    .build();

            productService.addProduct(productService.mapToDTO(apple));
            Product chicken = Product.builder()
                    .name("Chicken Breast")
                    .category("Meat")
                    .kcalPerKg(1100.0f)
                    .fatsPerKg(30.0f)
                    .carbsPerKg(0.0f)
                    .proteinsPerKg(230.0f)
                    .build();

            productService.addProduct(productService.mapToDTO(chicken));

            Product banana = Product.builder()
                    .name("Banana")
                    .category("Fruit")
                    .kcalPerKg(890.0f)
                    .fatsPerKg(3.0f)
                    .carbsPerKg(228.0f)
                    .proteinsPerKg(11.0f)
                    .build();

            Product rice = Product.builder()
                    .name("White Rice")
                    .category("Grain")
                    .kcalPerKg(1300.0f)
                    .fatsPerKg(10.0f)
                    .carbsPerKg(280.0f)
                    .proteinsPerKg(26.0f)
                    .build();

            Product egg = Product.builder()
                    .name("Egg")
                    .category("Dairy")
                    .kcalPerKg(1430.0f)
                    .fatsPerKg(100.0f)
                    .carbsPerKg(10.0f)
                    .proteinsPerKg(130.0f)
                    .build();

            Product oatmeal = Product.builder()
                    .name("Oatmeal")
                    .category("Grain")
                    .kcalPerKg(1600f)
                    .fatsPerKg(70.0f)
                    .carbsPerKg(280.0f)
                    .proteinsPerKg(50.0f)
                    .build();

            Product yogurt = Product.builder()
                    .name("Greek Yogurt")
                    .category("Dairy")
                    .kcalPerKg(590f)
                    .fatsPerKg(30.0f)
                    .carbsPerKg(40.0f)
                    .proteinsPerKg(100.0f)
                    .build();

            Product salmon = Product.builder()
                    .name("Salmon")
                    .category("Fish")
                    .kcalPerKg(2080f)
                    .fatsPerKg(130f)
                    .carbsPerKg(0f)
                    .proteinsPerKg(200f)
                    .build();

            Product beef = Product.builder()
                    .name("Beef")
                    .category("Meat")
                    .kcalPerKg(2500f)
                    .fatsPerKg(200f)
                    .carbsPerKg(0f)
                    .proteinsPerKg(260f)
                    .build();

            Product potato = Product.builder()
                    .name("Potato")
                    .category("Vegetable")
                    .kcalPerKg(770f)
                    .fatsPerKg(1.0f)
                    .carbsPerKg(170f)
                    .proteinsPerKg(20.0f)
                    .build();

            Product broccoli = Product.builder()
                    .name("Broccoli")
                    .category("Vegetable")
                    .kcalPerKg(340f)
                    .fatsPerKg(3.0f)
                    .carbsPerKg(60.0f)
                    .proteinsPerKg(30.0f)
                    .build();

            Product tomato = Product.builder()
                    .name("Tomato")
                    .category("Vegetable")
                    .kcalPerKg(180f)
                    .fatsPerKg(0.5f)
                    .carbsPerKg(40.0f)
                    .proteinsPerKg(8.0f)
                    .build();

            Product cucumber = Product.builder()
                    .name("Cucumber")
                    .category("Vegetable")
                    .kcalPerKg(160f)
                    .fatsPerKg(0.2f)
                    .carbsPerKg(35.0f)
                    .proteinsPerKg(6.0f)
                    .build();

            Product spinach = Product.builder()
                    .name("Spinach")
                    .category("Vegetable")
                    .kcalPerKg(230f)
                    .fatsPerKg(3.0f)
                    .carbsPerKg(20.0f)
                    .proteinsPerKg(30.0f)
                    .build();

            Product avocado = Product.builder()
                    .name("Avocado")
                    .category("Fruit")
                    .kcalPerKg(1600f)
                    .fatsPerKg(150f)
                    .carbsPerKg(80f)
                    .proteinsPerKg(20f)
                    .build();

            Product cheese = Product.builder()
                    .name("Cheddar Cheese")
                    .category("Dairy")
                    .kcalPerKg(4020f)
                    .fatsPerKg(330f)
                    .carbsPerKg(13f)
                    .proteinsPerKg(250f)
                    .build();

            Product milk = Product.builder()
                    .name("Milk")
                    .category("Dairy")
                    .kcalPerKg(420f)
                    .fatsPerKg(20f)
                    .carbsPerKg(50f)
                    .proteinsPerKg(35f)
                    .build();

            Product peanutButter = Product.builder()
                    .name("Peanut Butter")
                    .category("Spread")
                    .kcalPerKg(5880f)
                    .fatsPerKg(500f)
                    .carbsPerKg(200f)
                    .proteinsPerKg(250f)
                    .build();

            Product bread = Product.builder()
                    .name("Whole Wheat Bread")
                    .category("Grain")
                    .kcalPerKg(2500f)
                    .fatsPerKg(40f)
                    .carbsPerKg(460f)
                    .proteinsPerKg(110f)
                    .build();

            Product pasta = Product.builder()
                    .name("Pasta")
                    .category("Grain")
                    .kcalPerKg(1300f)
                    .fatsPerKg(15f)
                    .carbsPerKg(270f)
                    .proteinsPerKg(50f)
                    .build();

            Product tuna = Product.builder()
                    .name("Canned Tuna")
                    .category("Fish")
                    .kcalPerKg(1320f)
                    .fatsPerKg(10f)
                    .carbsPerKg(0f)
                    .proteinsPerKg(290f)
                    .build();

            Product carrots = Product.builder()
                    .name("Carrot")
                    .category("Vegetable")
                    .kcalPerKg(410f)
                    .fatsPerKg(1f)
                    .carbsPerKg(95f)
                    .proteinsPerKg(9f)
                    .build();

            Product orange = Product.builder()
                    .name("Orange")
                    .category("Fruit")
                    .kcalPerKg(470f)
                    .fatsPerKg(1f)
                    .carbsPerKg(120f)
                    .proteinsPerKg(9f)
                    .build();

            Product strawberry = Product.builder()
                    .name("Strawberry")
                    .category("Fruit")
                    .kcalPerKg(320f)
                    .fatsPerKg(1f)
                    .carbsPerKg(75f)
                    .proteinsPerKg(7f)
                    .build();

            Product almond = Product.builder()
                    .name("Almonds")
                    .category("Nuts")
                    .kcalPerKg(5790f)
                    .fatsPerKg(490f)
                    .carbsPerKg(220f)
                    .proteinsPerKg(210f)
                    .build();

            Product honey = Product.builder()
                    .name("Honey")
                    .category("Sweetener")
                    .kcalPerKg(3040f)
                    .fatsPerKg(0f)
                    .carbsPerKg(820f)
                    .proteinsPerKg(3f)
                    .build();

            productService.addProduct(productService.mapToDTO(salmon));
            productService.addProduct(productService.mapToDTO(beef));
            productService.addProduct(productService.mapToDTO(potato));
            productService.addProduct(productService.mapToDTO(broccoli));
            productService.addProduct(productService.mapToDTO(tomato));
            productService.addProduct(productService.mapToDTO(cucumber));
            productService.addProduct(productService.mapToDTO(spinach));
            productService.addProduct(productService.mapToDTO(avocado));
            productService.addProduct(productService.mapToDTO(cheese));
            productService.addProduct(productService.mapToDTO(milk));
            productService.addProduct(productService.mapToDTO(peanutButter));
            productService.addProduct(productService.mapToDTO(bread));
            productService.addProduct(productService.mapToDTO(pasta));
            productService.addProduct(productService.mapToDTO(tuna));
            productService.addProduct(productService.mapToDTO(carrots));
            productService.addProduct(productService.mapToDTO(orange));
            productService.addProduct(productService.mapToDTO(strawberry));
            productService.addProduct(productService.mapToDTO(almond));
            productService.addProduct(productService.mapToDTO(honey));
            productService.addProduct(productService.mapToDTO(oatmeal));
            productService.addProduct(productService.mapToDTO(yogurt));
            productService.addProduct(productService.mapToDTO(banana));
            productService.addProduct(productService.mapToDTO(rice));
            productService.addProduct(productService.mapToDTO(egg));

            // --- Ingredients ---
            Ingredient appleIng = Ingredient.builder()
                    .product(apple)
                    .quantity(150f) // in grams
                    .unit(Unit.GRAM)
                    .build();

            Ingredient chickenIng = Ingredient.builder()
                    .product(chicken)
                    .quantity(200f)
                    .unit(Unit.GRAM)
                    .build();

            Ingredient bananaIng = Ingredient.builder()
                    .product(banana)
                    .quantity(120f)
                    .unit(Unit.GRAM)
                    .build();

            Ingredient riceIng = Ingredient.builder()
                    .product(rice)
                    .quantity(180f)
                    .unit(Unit.GRAM)
                    .build();

            Ingredient eggIng = Ingredient.builder()
                    .product(egg)
                    .quantity(100f)
                    .unit(Unit.GRAM)
                    .build();

            Ingredient oatmealIng = Ingredient.builder()
                    .product(oatmeal)
                    .quantity(100f)
                    .unit(Unit.GRAM)
                    .build();

            Ingredient yogurtIng = Ingredient.builder()
                    .product(yogurt)
                    .quantity(150f)
                    .unit(Unit.GRAM)
                    .build();

            // --- Calculate Totals ---
            List<Ingredient> fruitIngredients = List.of(appleIng);
            List<Ingredient> chickenIngredients = List.of(chickenIng);
            List<Ingredient> smoothieIngredients = List.of(bananaIng);
            List<Ingredient> bowlIngredients = List.of(riceIng, eggIng);
            List<Ingredient> oatmealBowlIngredients = List.of(oatmealIng, bananaIng);
            List<Ingredient> yogurtParfaitIngredients = List.of(yogurtIng, appleIng);

            Recipe oatmealBowl = Recipe.builder()
                    .name("Oatmeal Bowl")
                    .mealType("Breakfast")
                    .ingredientList(oatmealBowlIngredients)
                    .totalKcal(recipeService.calculateTotalKcal(oatmealBowlIngredients))
                    .totalProtein(recipeService.calculateTotalProteins(oatmealBowlIngredients))
                    .totalFats(recipeService.calculateTotalFats(oatmealBowlIngredients))
                    .totalCarbs(recipeService.calculateTotalCarbs(oatmealBowlIngredients))
                    .preparationSteps("1. Cook oatmeal\n2. Add banana slices\n3. Serve warm")
                    .imageUrl("/uploads/recipes/spring-berry-oatmeal-bowl.jpg")
                    .build();

            Recipe yogurtParfait = Recipe.builder()
                    .name("Yogurt Parfait")
                    .mealType("Snack")
                    .ingredientList(yogurtParfaitIngredients)
                    .totalKcal(recipeService.calculateTotalKcal(yogurtParfaitIngredients))
                    .totalProtein(recipeService.calculateTotalProteins(yogurtParfaitIngredients))
                    .totalFats(recipeService.calculateTotalFats(yogurtParfaitIngredients))
                    .totalCarbs(recipeService.calculateTotalCarbs(yogurtParfaitIngredients))
                    .preparationSteps("1. Layer yogurt and apple slices\n2. Chill and serve")
                    .imageUrl("/uploads/recipes/yogurt-parfait.jpg")
                    .build();

            Recipe fruitRecipe = Recipe.builder()
                    .name("Fruit Snack")
                    .mealType("Snack")
                    .ingredientList(fruitIngredients)
                    .totalKcal(recipeService.calculateTotalKcal(fruitIngredients))
                    .totalProtein(recipeService.calculateTotalProteins(fruitIngredients))
                    .totalFats(recipeService.calculateTotalFats(fruitIngredients))
                    .totalCarbs(recipeService.calculateTotalCarbs(fruitIngredients))
                    .preparationSteps("1. Wash all fruits thoroughly.\n"
                            + "2. Peel and cut the fruits into bite-sized pieces.\n"
                            + "3. Mix them in a bowl and chill before serving.")
                    .imageUrl("/uploads/recipes/Fruit-salad-recipe-3.jpg")
                    .build();

            Recipe chickenRecipe = Recipe.builder()
                    .name("Grilled Chicken")
                    .mealType("Lunch")
                    .ingredientList(chickenIngredients)
                    .totalKcal(recipeService.calculateTotalKcal(chickenIngredients))
                    .totalProtein(recipeService.calculateTotalProteins(chickenIngredients))
                    .totalFats(recipeService.calculateTotalFats(chickenIngredients))
                    .totalCarbs(recipeService.calculateTotalCarbs(chickenIngredients))
                    .preparationSteps("1. Season the chicken with salt, pepper, and spices.\n"
                            + "2. Preheat the grill to medium-high heat.\n"
                            + "3. Grill the chicken for 6–8 minutes on each side or until fully cooked.")
                    .imageUrl("/uploads/recipes/Juicy-Baked-Chicken-3-cropped.jpg")
                    .build();

            Recipe bananaSmoothie = Recipe.builder()
                    .name("Banana Smoothie")
                    .mealType("Breakfast")
                    .ingredientList(smoothieIngredients)
                    .totalKcal(recipeService.calculateTotalKcal(smoothieIngredients))
                    .totalProtein(recipeService.calculateTotalProteins(smoothieIngredients))
                    .totalFats(recipeService.calculateTotalFats(smoothieIngredients))
                    .totalCarbs(recipeService.calculateTotalCarbs(smoothieIngredients))
                    .preparationSteps("1. Peel banana\n2. Blend until smooth\n3. Serve chilled")
                    .imageUrl("/uploads/recipes/Simply-Recipes-Peanut-Butter-Banana-Smoothie-LEAD-4_RECIRC-af849a5c756143aa88c80b727a44cbaf.jpg")
                    .build();

            Recipe riceEggBowl = Recipe.builder()
                    .name("Rice & Egg Bowl")
                    .mealType("Dinner")
                    .ingredientList(bowlIngredients)
                    .totalKcal(recipeService.calculateTotalKcal(bowlIngredients))
                    .totalProtein(recipeService.calculateTotalProteins(bowlIngredients))
                    .totalFats(recipeService.calculateTotalFats(bowlIngredients))
                    .totalCarbs(recipeService.calculateTotalCarbs(bowlIngredients))
                    .preparationSteps("1. Cook rice\n2. Fry egg\n3. Combine in bowl\n4. Season to taste")
                    .imageUrl("/uploads/recipes/gyeran-bap-5.jpg")
                    .build();

            Ingredient salmonIng = Ingredient.builder()
                    .product(salmon)
                    .quantity(200f)
                    .unit(Unit.GRAM)
                    .build();

            Ingredient broccoliIng = Ingredient.builder()
                    .product(broccoli)
                    .quantity(150f)
                    .unit(Unit.GRAM)
                    .build();

            Recipe salmonRecipe = Recipe.builder()
                    .name("Baked Salmon with Broccoli")
                    .mealType("Dinner")
                    .ingredientList(List.of(salmonIng, broccoliIng))
                    .totalKcal(recipeService.calculateTotalKcal(List.of(salmonIng, broccoliIng)))
                    .totalProtein(recipeService.calculateTotalProteins(List.of(salmonIng, broccoliIng)))
                    .totalFats(recipeService.calculateTotalFats(List.of(salmonIng, broccoliIng)))
                    .totalCarbs(recipeService.calculateTotalCarbs(List.of(salmonIng, broccoliIng)))
                    .preparationSteps("1. Preheat oven to 180°C\n"
                            + "2. Place salmon on tray, season with salt, pepper, lemon\n"
                            + "3. Bake for 20 minutes\n"
                            + "4. Steam broccoli and serve together")
                    .imageUrl("/uploads/recipes/salmon-broccoli.jpg")
                    .build();

            Ingredient tunaIng = Ingredient.builder()
                    .product(tuna)
                    .quantity(150f)
                    .unit(Unit.GRAM)
                    .build();

            Ingredient tomatoIng = Ingredient.builder()
                    .product(tomato)
                    .quantity(100f)
                    .unit(Unit.GRAM)
                    .build();

            Ingredient cucumberIng = Ingredient.builder()
                    .product(cucumber)
                    .quantity(100f)
                    .unit(Unit.GRAM)
                    .build();

            Ingredient spinachIng = Ingredient.builder()
                    .product(spinach)
                    .quantity(50f)
                    .unit(Unit.GRAM)
                    .build();

            Recipe tunaSalad = Recipe.builder()
                    .name("Tuna Salad")
                    .mealType("Lunch")
                    .ingredientList(List.of(tunaIng, tomatoIng, cucumberIng, spinachIng))
                    .totalKcal(recipeService.calculateTotalKcal(List.of(tunaIng, tomatoIng, cucumberIng, spinachIng)))
                    .totalProtein(recipeService.calculateTotalProteins(List.of(tunaIng, tomatoIng, cucumberIng, spinachIng)))
                    .totalFats(recipeService.calculateTotalFats(List.of(tunaIng, tomatoIng, cucumberIng, spinachIng)))
                    .totalCarbs(recipeService.calculateTotalCarbs(List.of(tunaIng, tomatoIng, cucumberIng, spinachIng)))
                    .preparationSteps("1. Drain tuna\n"
                            + "2. Chop tomato and cucumber\n"
                            + "3. Mix all with spinach and season with olive oil and lemon")
                    .imageUrl("/uploads/recipes/tuna-salad.jpg")
                    .build();

            Ingredient beefIng = Ingredient.builder()
                    .product(beef)
                    .quantity(200f)
                    .unit(Unit.GRAM)
                    .build();

            Ingredient pastaIng = Ingredient.builder()
                    .product(pasta)
                    .quantity(150f)
                    .unit(Unit.GRAM)
                    .build();

            Ingredient carrotIng = Ingredient.builder()
                    .product(carrots)
                    .quantity(80f)
                    .unit(Unit.GRAM)
                    .build();

            Recipe spaghettiRecipe = Recipe.builder()
                    .name("Spaghetti with Beef and Veggies")
                    .mealType("Dinner")
                    .ingredientList(List.of(beefIng, pastaIng, tomatoIng, carrotIng))
                    .totalKcal(recipeService.calculateTotalKcal(List.of(beefIng, pastaIng, tomatoIng, carrotIng)))
                    .totalProtein(recipeService.calculateTotalProteins(List.of(beefIng, pastaIng, tomatoIng, carrotIng)))
                    .totalFats(recipeService.calculateTotalFats(List.of(beefIng, pastaIng, tomatoIng, carrotIng)))
                    .totalCarbs(recipeService.calculateTotalCarbs(List.of(beefIng, pastaIng, tomatoIng, carrotIng)))
                    .preparationSteps("1. Cook pasta al dente\n"
                            + "2. Fry ground beef with spices\n"
                            + "3. Add chopped tomatoes and carrots, simmer 10 min\n"
                            + "4. Combine with pasta and serve")
                    .imageUrl("/uploads/recipes/spaghetti-beef.jpg")
                    .build();

            Ingredient breadIng = Ingredient.builder()
                    .product(bread)
                    .quantity(80f)
                    .unit(Unit.GRAM)
                    .build();

            Ingredient pbIng = Ingredient.builder()
                    .product(peanutButter)
                    .quantity(30f)
                    .unit(Unit.GRAM)
                    .build();

            Ingredient bananaIng2 = Ingredient.builder()
                    .product(banana)
                    .quantity(100f)
                    .unit(Unit.GRAM)
                    .build();

            Recipe pbSandwich = Recipe.builder()
                    .name("Peanut Butter Banana Sandwich")
                    .mealType("Snack")
                    .ingredientList(List.of(breadIng, pbIng, bananaIng2))
                    .totalKcal(recipeService.calculateTotalKcal(List.of(breadIng, pbIng, bananaIng2)))
                    .totalProtein(recipeService.calculateTotalProteins(List.of(breadIng, pbIng, bananaIng2)))
                    .totalFats(recipeService.calculateTotalFats(List.of(breadIng, pbIng, bananaIng2)))
                    .totalCarbs(recipeService.calculateTotalCarbs(List.of(breadIng, pbIng, bananaIng2)))
                    .preparationSteps("1. Toast bread\n"
                            + "2. Spread peanut butter\n"
                            + "3. Add banana slices and serve")
                    .imageUrl("/uploads/recipes/pb-banana-sandwich.jpg")
                    .build();

// Smoothie truskawkowe
            Ingredient strawberryIng = Ingredient.builder()
                    .product(strawberry)
                    .quantity(150f)
                    .unit(Unit.GRAM)
                    .build();

            Ingredient milkIng = Ingredient.builder()
                    .product(milk)
                    .quantity(200f)
                    .unit(Unit.MILLILITERS)
                    .build();

            Ingredient honeyIng = Ingredient.builder()
                    .product(honey)
                    .quantity(20f)
                    .unit(Unit.GRAM)
                    .build();

            Recipe strawberrySmoothie = Recipe.builder()
                    .name("Strawberry Smoothie")
                    .mealType("Breakfast")
                    .ingredientList(List.of(strawberryIng, milkIng, honeyIng))
                    .totalKcal(recipeService.calculateTotalKcal(List.of(strawberryIng, milkIng, honeyIng)))
                    .totalProtein(recipeService.calculateTotalProteins(List.of(strawberryIng, milkIng, honeyIng)))
                    .totalFats(recipeService.calculateTotalFats(List.of(strawberryIng, milkIng, honeyIng)))
                    .totalCarbs(recipeService.calculateTotalCarbs(List.of(strawberryIng, milkIng, honeyIng)))
                    .preparationSteps("1. Add all ingredients to blender\n"
                            + "2. Blend until smooth\n"
                            + "3. Serve chilled")
                    .imageUrl("/uploads/recipes/strawberry-smoothie.jpg")
                    .build();


            // Add diets

            Diet weightLossDiet = Diet.builder()
                    .privateDiet(false)
                    .name("Weight Loss Plan")
                    .description("A balanced, calorie-deficit diet focused on fat loss.")
                    .purpose("Includes high-protein meals.")
                    .dietitianId(savedUser4.getId())
                    .totalKcal(1800f)
                    .totalProtein(130f)
                    .totalFats(60f)
                    .totalCarbs(160f)
                    .days(List.of(
                            DietDay.builder()
                                    .recipes(Map.of(
                                            "4:30", fruitRecipe,
                                            "12:40", chickenRecipe
                                    ))
                                    .build(),
                            DietDay.builder()
                                    .recipes(Map.of(
                                            "7:30", fruitRecipe,
                                            "18:40", chickenRecipe
                                    ))
                                    .build()
                    ))
                    .build();


            Diet massDiet = Diet.builder()
                    .privateDiet(false)
                    .name("Muscle Gain Plan")
                    .description("High-calorie meals aimed at muscle mass increase.")
                    .purpose("Includes calorie surplus and protein-rich recipes.")
                    .dietitianId(savedUser2.getId())
                    .totalKcal(1800f)
                    .totalProtein(130f)
                    .totalFats(60f)
                    .totalCarbs(160f)
                    .days(List.of(
                            DietDay.builder()
                                    .recipes(Map.of(
                                            "4:30", fruitRecipe,
                                            "12:40", chickenRecipe
                                    ))
                                    .build()
                    ))
                    .build();

            Diet nextD = Diet.builder()
                    .privateDiet(true)
                    .name("Private Diet Plan")
                    .description("Custom diet tailored to individual health needs.")
                    .purpose("Includes high-protein meals.")
                    .dietitianId(savedUser2.getId())
                    .totalKcal(1800f)
                    .totalProtein(130f)
                    .totalFats(60f)
                    .totalCarbs(160f)
                    .days(List.of(
                            DietDay.builder()
                                    .recipes(Map.of(
                                           "4:30", fruitRecipe,
                                            "12:40", chickenRecipe
                                    ))
                                    .build()
                    ))
                    .build();

            dietService.saveDiet(weightLossDiet);
            Diet massDietSaved = dietService.saveDiet(massDiet);
            dietService.saveDiet(nextD);

            Diet balancedDiet = Diet.builder()
                    .privateDiet(false)
                    .name("Balanced Diet Plan")
                    .description("A well-rounded diet for general health and energy.")
                    .purpose("Supports energy levels and muscle maintenance.")
                    .dietitianId(savedUser2.getId())
                    .totalKcal(2200f)
                    .totalProtein(150f)
                    .totalFats(70f)
                    .totalCarbs(200f)
                    .days(List.of(
                            DietDay.builder()
                                    .recipes(Map.of(
                                            "08:00", bananaSmoothie,
                                            "19:00", riceEggBowl
                                    ))
                                    .build()
                    ))
                    .build();

            dietService.saveDiet(balancedDiet);

            Diet highProteinStart = Diet.builder()
                    .privateDiet(false)
                    .name("High Protein Start")
                    .description("Diet focused on increasing protein intake in the morning.")
                    .purpose("Great for training days.")
                    .dietitianId(savedUser2.getId())
                    .totalKcal(2000f)
                    .totalProtein(160f)
                    .totalFats(55f)
                    .totalCarbs(180f)
                    .days(List.of(
                            DietDay.builder()
                                    .recipes(Map.of(
                                            "07:30", oatmealBowl,
                                            "10:30", yogurtParfait
                                    ))
                                    .build(),
                            DietDay.builder()
                                    .recipes(Map.of(
                                            "05:30", oatmealBowl,
                                            "12:30", yogurtParfait
                                    ))
                                    .build()
                    ))
                    .build();

            dietService.saveDiet(highProteinStart);

            Diet mediterraneanDiet = Diet.builder()
                    .privateDiet(false)
                    .name("Mediterranean Diet")
                    .description("Rich in fish, vegetables, and olive oil.")
                    .purpose("Heart health and balanced nutrition.")
                    .dietitianId(savedUser2.getId())
                    .totalKcal(2200f)
                    .totalProtein(120f)
                    .totalFats(80f)
                    .totalCarbs(250f)
                    .days(List.of(
                            DietDay.builder()
                                    .recipes(Map.of(
                                            "08:00", oatmealBowl,
                                            "12:30", chickenRecipe,
                                            "18:30", riceEggBowl
                                    ))
                                    .build()
                    ))
                    .build();

            Diet ketoDiet = Diet.builder()
                    .privateDiet(false)
                    .name("Keto Diet")
                    .description("Low carb, high fat diet.")
                    .purpose("Weight loss and stable energy.")
                    .dietitianId(savedUser4.getId())
                    .totalKcal(2000f)
                    .totalProtein(140f)
                    .totalFats(150f)
                    .totalCarbs(30f)
                    .days(List.of(
                            DietDay.builder()
                                    .recipes(Map.of(
                                            "09:00", chickenRecipe,
                                            "14:00", yogurtParfait
                                    ))
                                    .build()
                    ))
                    .build();

            Diet vegetarianDiet = Diet.builder()
                    .privateDiet(false)
                    .name("Vegetarian Diet")
                    .description("Plant-based meals rich in fibers and vitamins.")
                    .purpose("General health and wellness.")
                    .dietitianId(savedUser2.getId())
                    .totalKcal(2100f)
                    .totalProtein(100f)
                    .totalFats(60f)
                    .totalCarbs(300f)
                    .days(List.of(
                            DietDay.builder()
                                    .recipes(Map.of(
                                            "07:30", bananaSmoothie,
                                            "13:00", oatmealBowl,
                                            "18:30", yogurtParfait
                                    ))
                                    .build()
                    ))
                    .build();

            Diet sevenDayDiet = Diet.builder()
                    .privateDiet(false)
                    .name("7-Day Balanced Plan")
                    .description("Full week balanced meal plan for energy and health.")
                    .purpose("Designed to cover 7 days with varied meals.")
                    .dietitianId(savedUser2.getId())
                    .totalKcal(2200f)
                    .totalProtein(150f)
                    .totalFats(70f)
                    .totalCarbs(200f)
                    .days(List.of(
                            DietDay.builder().recipes(Map.of("08:00", oatmealBowl, "13:00", chickenRecipe, "19:00", riceEggBowl)).build(),
                            DietDay.builder().recipes(Map.of("08:00", bananaSmoothie, "13:00", tunaSalad, "19:00", spaghettiRecipe)).build(),
                            DietDay.builder().recipes(Map.of("08:00", yogurtParfait, "13:00", chickenRecipe, "19:00", salmonRecipe)).build(),
                            DietDay.builder().recipes(Map.of("08:00", oatmealBowl, "13:00", spaghettiRecipe, "19:00", riceEggBowl)).build(),
                            DietDay.builder().recipes(Map.of("08:00", strawberrySmoothie, "13:00", tunaSalad, "19:00", chickenRecipe)).build(),
                            DietDay.builder().recipes(Map.of("08:00", bananaSmoothie, "13:00", salmonRecipe, "19:00", riceEggBowl)).build(),
                            DietDay.builder().recipes(Map.of("08:00", oatmealBowl, "13:00", chickenRecipe, "19:00", tunaSalad)).build()
                    ))
                    .build();


            Diet fiveDayDiet = Diet.builder()
                    .privateDiet(false)
                    .name("5-Day Energy Plan")
                    .description("Diet for five days focused on keeping energy levels high.")
                    .purpose("Great for work week routine.")
                    .dietitianId(savedUser4.getId())
                    .totalKcal(2100f)
                    .totalProtein(140f)
                    .totalFats(65f)
                    .totalCarbs(220f)
                    .days(List.of(
                            DietDay.builder().recipes(Map.of("08:00", yogurtParfait, "12:00", chickenRecipe, "18:00", riceEggBowl)).build(),
                            DietDay.builder().recipes(Map.of("08:00", oatmealBowl, "12:00", tunaSalad, "18:00", spaghettiRecipe)).build(),
                            DietDay.builder().recipes(Map.of("08:00", bananaSmoothie, "12:00", chickenRecipe, "18:00", salmonRecipe)).build(),
                            DietDay.builder().recipes(Map.of("08:00", strawberrySmoothie, "12:00", tunaSalad, "18:00", riceEggBowl)).build(),
                            DietDay.builder().recipes(Map.of("08:00", oatmealBowl, "12:00", chickenRecipe, "18:00", spaghettiRecipe)).build()
                    ))
                    .build();

            Diet threeDayDiet = Diet.builder()
                    .privateDiet(false)
                    .name("3-Day Reset Plan")
                    .description("Short 3-day diet to reset metabolism.")
                    .purpose("Ideal for quick reset or detox before training block.")
                    .dietitianId(savedUser2.getId())
                    .totalKcal(1800f)
                    .totalProtein(130f)
                    .totalFats(55f)
                    .totalCarbs(150f)
                    .days(List.of(
                            DietDay.builder().recipes(Map.of("08:00", oatmealBowl, "12:00", chickenRecipe, "18:00", riceEggBowl)).build(),
                            DietDay.builder().recipes(Map.of("08:00", bananaSmoothie, "12:00", tunaSalad, "18:00", salmonRecipe)).build(),
                            DietDay.builder().recipes(Map.of("08:00", yogurtParfait, "12:00", spaghettiRecipe, "18:00", chickenRecipe)).build()
                    ))
                    .build();

            dietService.saveDiet(sevenDayDiet);
            dietService.saveDiet(fiveDayDiet);
            dietService.saveDiet(threeDayDiet);
            dietService.saveDiet(mediterraneanDiet);
            dietService.saveDiet(ketoDiet);
            dietService.saveDiet(vegetarianDiet);


            // --- Save Recipes ---
            recipeService.saveRecipe(fruitRecipe);
            recipeService.saveRecipe(chickenRecipe);
            recipeService.saveRecipe(bananaSmoothie);
            recipeService.saveRecipe(riceEggBowl);
            recipeService.saveRecipe(oatmealBowl);
            recipeService.saveRecipe(yogurtParfait);
            recipeService.saveRecipe(salmonRecipe);
            recipeService.saveRecipe(tunaSalad);
            recipeService.saveRecipe(spaghettiRecipe);
            recipeService.saveRecipe(pbSandwich);
            recipeService.saveRecipe(strawberrySmoothie);

            person2.assignClientToDietitian(person3.getId());

            userService.updateUser(person2);

            // Assign diet
            dietService.assignDietToClient(savedUser1.getId(),savedUser2.getId(),massDietSaved.getId(),LocalDate.now().toString());

            System.out.println("Sample data initialized.");
        }
    }
}
