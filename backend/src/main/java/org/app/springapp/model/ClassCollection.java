package org.app.springapp.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.app.springapp.common.enums.CollectionStatus;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.io.File;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;


@Document("collections")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ClassCollection {
    @Id
    private String id;
    private String name;
    private String description;
    private BigDecimal targetAmount;
    private BigDecimal currentAmount = BigDecimal.ZERO;
    Map<String,List<String>> payments = new HashMap<>(); // Child id / treasurer id, links to transaction
    private LocalDateTime startDate = LocalDateTime.now();;
    private LocalDateTime endDate;
    private String createdByUserId; // Treasurer id
    private String logoUrl;
    List<String> files;   // Recipes and invoices
    String accountNumber;   // Number of collection account
    CollectionStatus status;
}
