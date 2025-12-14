package org.app.springapp.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;
import org.app.springapp.common.enums.TransactionType;
import java.time.LocalDateTime;

@Entity
@Table(name = "transactions")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Transaction {
    @Id
    @NotBlank
    private String id;

    @NotBlank
    private String parentId;

    @Enumerated(EnumType.STRING)
    @NotNull
    private TransactionType type;

    @Positive
    private double amount;

    @NotBlank
    private String description;

    private String collectionId;

    @NotNull
    private LocalDateTime createdAt;
}
