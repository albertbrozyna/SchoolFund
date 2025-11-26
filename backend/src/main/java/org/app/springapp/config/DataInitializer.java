package org.app.springapp.config;

import lombok.RequiredArgsConstructor;
import org.app.springapp.common.enums.UserRole;
import org.app.springapp.dto.CreateSchoolClassRequest;
import org.app.springapp.dto.child.CreateChildRequest;
import org.app.springapp.dto.collections.CreateCollectionRequest;
import org.app.springapp.model.*;
import org.app.springapp.service.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collections;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserService userService;
    private final SchoolClassService schoolClassService;
    private final ChildService childService;
    private final ClassCollectionService collectionService;
    private final BankAccountService bankAccountService;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {

        if (userService.countRecords() == 0) {
            System.out.println("Starting data initialization...");

            // 1. Create Users
            User treasurer = createUser("Jan", "Skarbnik", "skarbnik@test.com", UserRole.PARENT);
            User parent1 = createUser("Anna", "Rodzic", "rodzic1@test.com", UserRole.PARENT);
            User parent2 = createUser("Marek", "Ojciec", "rodzic2@test.com", UserRole.PARENT);

            System.out.println("Users created: Treasurer, Parent1, Parent2");

            // 2. Personal Finance (Top-up accounts)
            bankAccountService.depositToAccount(parent1.getId(), BigDecimal.valueOf(1000));
            bankAccountService.depositToAccount(parent2.getId(), BigDecimal.valueOf(500));
            bankAccountService.depositToAccount(treasurer.getId(), BigDecimal.valueOf(2000));

            System.out.println("Virtual wallets topped up.");

            // 3. Create Class
            CreateSchoolClassRequest classRequest = new CreateSchoolClassRequest("Class 1A - Lions");
            SchoolClass schoolClass = schoolClassService.createClass(treasurer.getId(), classRequest);
            String classCode = schoolClass.getClassCode();

            System.out.println("Class created: " + schoolClass.getName() + " (Code: " + classCode + ")");

            // 4. Create Children and Join Class

            // Child 1 (Parent 1)
            CreateChildRequest childReq1 = new CreateChildRequest("John", "Doe", LocalDate.of(2015, 5, 1));
            var childResponse1 = childService.createChild(parent1.getId(), childReq1, null);
            String child1Id = childResponse1.childId();

            // Child 2 (Parent 2)
            CreateChildRequest childReq2 = new CreateChildRequest("Mary", "Smith", LocalDate.of(2016, 2, 20));
            var childResponse2 = childService.createChild(parent2.getId(), childReq2, null);
            String child2Id = childResponse2.childId();

            System.out.println("Children created.");

            // Request to join class
            childService.requestJoinChildToClass(child1Id, classCode);
            childService.requestJoinChildToClass(child2Id, classCode);

            // Treasurer accepts requests
            schoolClassService.acceptRequestToJoinSchoolClass(treasurer.getId(), child1Id, schoolClass.getClassId());
            schoolClassService.acceptRequestToJoinSchoolClass(treasurer.getId(), child2Id, schoolClass.getClassId());

            System.out.println("Children accepted into class by Treasurer.");

            // 5. Create Collection
            CreateCollectionRequest collectionReq = new CreateCollectionRequest(
                    "Cinema Trip",
                    "Tickets and popcorn",
                    schoolClass.getClassId(),
                    BigDecimal.valueOf(50),
                    LocalDate.now().plusMonths(1)
            );

            ClassCollection collection = collectionService.createCollection(treasurer.getId(), collectionReq, null);
            String collectionId = collection.getId();

            System.out.println("Collection created: " + collection.getName() + " (Target: " + collection.getTargetAmount() + " PLN)");

            // 6. Payments and Transactions

            // Parent 1 pays for Child 1
            collectionService.payForChild(parent1.getId(), collectionId, child1Id, BigDecimal.valueOf(50));
            System.out.println("Parent 1 paid for child (50 PLN)");

            // Treasurer deposits general funds (e.g., from a bake sale)
            collectionService.depositByTreasurer(treasurer.getId(), collectionId, BigDecimal.valueOf(200));
            System.out.println("Treasurer deposited general funds (200 PLN)");

            // Treasurer withdraws funds
            collectionService.withdrawByTreasurer(treasurer.getId(), collectionId, BigDecimal.valueOf(100));
            System.out.println("Treasurer withdrew funds (100 PLN)");

            // 7. Verify State
            ClassCollection updatedCollection = collectionService.getCollectionById(collectionId);
            System.out.println("Current collected amount: " + updatedCollection.getCurrentAmount() + " PLN");
            System.out.println("Number of child transactions: " + updatedCollection.getPayments().size());
            System.out.println("Number of operational transactions: " + updatedCollection.getOperationalTransactionsIds().size());

            // 8. Generate PDF Report (Test)
            try {
                byte[] pdfReport = collectionService.generatePdfReport(collectionId);
                System.out.println("PDF Report generated successfully (Size: " + pdfReport.length + " bytes)");
            } catch (Exception e) {
                System.err.println("Error generating PDF: " + e.getMessage());
            }

            System.out.println("Data initialization completed.");
        }
    }

    private User createUser(String firstName, String lastName, String email, UserRole role) {
        User user = User.builder()
                .firstName(firstName)
                .lastName(lastName)
                .email(email)
                .password(passwordEncoder.encode("password"))
                .role(role)
                .dateOfBirth(LocalDate.of(1990, 1, 1))
                .blocked(false)
                .childrenIds(Collections.emptyList())
                .classes(Collections.emptyList())
                .chats(Collections.emptyList())
                .build();
        return userService.saveUser(user);
    }
}