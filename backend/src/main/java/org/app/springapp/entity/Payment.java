package org.app.springapp.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "payments")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Payment {
    @Id
    @NotBlank
    private String id;

    @NotBlank
    private String collectionId;

    private String childId;
    private String description;

    @NotBlank
    private String paidByParentId;

    @Positive
    private double amount;

    @NotNull
    private LocalDateTime createdAt;
}
