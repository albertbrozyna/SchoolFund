package org.app.springapp.model;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Document("accounts")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BankAccount {
    @Id
    private String id;
    @NotBlank
    private String ownerId;
    private List<String> transactionsIds;
    private BigDecimal amount;
    @Builder.Default
    private String currency = "PLN";
    @Builder.Default
    private LocalDate createdAt = LocalDate.now();
}
