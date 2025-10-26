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
    private final TransactionService recipeService;
    private final SchoolClassService productService;
    private final ChatService clientReportService;

    @Override
    public void run(String... args) throws Exception {





        if(userService.countRecords() == 0){
//            User person1 = new User("Jakub","Bak", LocalDate.of(2002, 4, 30), 85.5, 183.2, "Male","bakjakub@gmail.com","Client",  passwordEncoder.encode("bb"));
//            User person2 = new User("Albert","Brozyna", LocalDate.of(2005, 7, 30), 84, 192.3, "Male","brozynaalbert@gmail.com","Dietetic", passwordEncoder.encode("bb"));
//
//            User person3 = new User("Rafal","Szkopik", LocalDate.of(2003, 4, 25), 0, 180, "Male","szkopikrafal@gmail.com","Client", passwordEncoder.encode("bb"));
//            User person4 = new User("Zbysław","Ciszek", LocalDate.of(1999,12,12),45, 150.5,"Male","zb@gmail.com","Client", passwordEncoder.encode("bb"));

//
//            User savedUser1 = userService.saveUser(person1);
//            User savedUser2 = userService.saveUser(person2);
//            User savedUser3 = userService.saveUser(person3);
//            User savedUser4 =userService.saveUser(person4);
//            person2.assignClientToDietitian(person1.getId());
//
//            userService.updateUser(person2);





            System.out.println("Sample data initialized.");
        }
    }
}
