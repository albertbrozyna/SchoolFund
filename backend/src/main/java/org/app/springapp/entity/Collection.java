package org.app.springapp.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "collections")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Collection {
    @Id
    @NotBlank
    private String id;

    @NotBlank
    private String classId;

    @NotBlank
    private String name;

    @NotBlank
    private String description;

    @Positive
    private double amountPerChild;

    @NotBlank
    private String iban;

    private String image;
    private LocalDate dueDate;

    @NotNull
    private LocalDateTime createdAt;

    private boolean active;
    private Boolean isBlocked;
}
