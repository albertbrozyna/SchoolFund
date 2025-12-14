package org.app.springapp.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "parents")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Parent {
    @Id
    private String id;

    private String password;

    private String name;
    private String avatar;
    private String email;
    private double balance;

    private Boolean isAdmin;
    private Boolean isBlocked;

    private LocalDateTime createdAt;
    private LocalDate dateOfBirth;
    private String phone;
}
