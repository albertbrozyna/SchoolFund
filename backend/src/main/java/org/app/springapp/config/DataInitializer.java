package org.app.springapp.config;

import lombok.RequiredArgsConstructor;
import org.app.springapp.common.enums.TransactionType;
import org.app.springapp.entity.*;
import org.app.springapp.service.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final ParentService parentService;
    private final ChildService childService;
    private final ClassRoomService classRoomService;
    private final CollectionService collectionService;
    private final PaymentService paymentService;
    private final TransactionService transactionService;
    private final MessageService messageService;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (!parentService.getAll().isEmpty()) {
            return;
        }

        System.out.println("Initializing demo data...");

        // ============================
        // 1. PARENTS
        // ============================

        Parent parent1 = new Parent(
            "p1",
            passwordEncoder.encode("password123"),
            "Anna Kowalska",
            null,
            "anna@test.com",
            500.0,
            false,
            false,
            LocalDateTime.now(),
            LocalDate.of(1985, 3, 15),
            "500600700"
        );
        parentService.save(parent1);

        Parent parent2 = new Parent(
            "p2",
            passwordEncoder.encode("alamakota12"),
            "Marek Nowak",
            null,
            "marek@test.com",
            300.0,
            false,
            false,
            LocalDateTime.now(),
            LocalDate.of(1980, 6, 21),
            "601700800"
        );
        parentService.save(parent2);

        Parent parent3 = new Parent(
            "p3",
            passwordEncoder.encode("kotletschabowy"),
            "Tomasz Perła",
            null,
            "tomek@test.com",
            300.0,
            true,
            false,
            LocalDateTime.now(),
            LocalDate.of(1980, 6, 21),
            "601700822"
        );
        parentService.save(parent3);

        System.out.println("Parents created");

        // ============================
        // 2. CLASS
        // ============================

        ClassRoom classRoom = new ClassRoom(
            "c1",
            "1A",
            "ABC123",
            "p1",
            false,
            LocalDateTime.now()
        );

        classRoomService.save(classRoom);
        System.out.println("Class created");

        // ============================
        // 3. CHILDREN
        // ============================

        Child child1 = new Child(
            "ch1",
            "p1",
            "Kacper Kowalski",
            "",
            LocalDate.of(2015, 5, 1),
            "c1",
            true,
            LocalDateTime.now()
        );
        childService.create(child1);

        Child child2 = new Child(
            "ch2",
            "p2",
            "Zuzia Nowak",
            "",
            LocalDate.of(2016, 8, 12),
            "c1",
            true,
            LocalDateTime.now()
        );
        childService.create(child2);

        System.out.println("Children created");

        // ============================
        // 4. COLLECTION
        // ============================

        Collection collection = new Collection(
            "col1",
            "c1",
            "Wycieczka do kina",
            "Bilety + popcorn",
            50,
            "PL1234567890000000000000",
            null,
            LocalDate.now().plusMonths(1),
            LocalDateTime.now(),
            true,
            false
        );

        collectionService.create(collection);
        System.out.println("Collection created");

        // ============================
        // 5. PAYMENT
        // ============================

        Payment payment = new Payment(
            "pay1",
            "col1",
            "ch1",
            "Opłata za Kacpra",
            "p1",
            50,
            LocalDateTime.now()
        );

        paymentService.addPayment(payment);
        System.out.println("Payment recorded");

        // ============================
        // 6. TRANSACTION
        // ============================

        Transaction transaction = new Transaction(
            "t1",
            "p1",
            TransactionType.payment,
            50,
            "Płatność za kolekcję",
            "col1",
            LocalDateTime.now()
        );

        transactionService.save(transaction);
        System.out.println("Transaction created");

        // ============================
        // 7. MESSAGE
        // ============================

        Message msg = new Message(
            "m1",
            "p1",
            "p2",
            "Cześć! Pamiętaj o jutrzejszym zebraniu.",
            LocalDateTime.now(),
            false
        );

        messageService.send(msg);
        System.out.println("Message added");
        System.out.println("Demo data initialization completed.");
    }
}
