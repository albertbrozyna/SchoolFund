package org.app.springapp.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Past;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "children")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Child {
    @Id
    @NotBlank
    private String id;

    @NotBlank
    private String parentId;

    @NotBlank
    private String name;

    private String avatar;

    @Past
    private LocalDate dateOfBirth;

    private String classId;
    private Boolean approved;

    @NotNull
    private LocalDateTime createdAt;
}