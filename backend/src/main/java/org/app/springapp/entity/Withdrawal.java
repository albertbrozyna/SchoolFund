package org.app.springapp.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "withdrawals")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Withdrawal {
    @Id
    @NotBlank
    private String id;

    @NotBlank
    private String madeByParentId;

    @NotNull
    private LocalDateTime createdAt;

    @Positive
    private double amount;

    private String description;
    private String childId;

    @NotBlank
    private String collectionId;
}