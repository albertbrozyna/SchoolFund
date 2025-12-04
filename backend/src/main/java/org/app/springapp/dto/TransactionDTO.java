package org.app.springapp.dto;

import lombok.*;
import org.app.springapp.common.enums.TransactionType;
import java.time.*;

@Data
public class TransactionDTO {
    private String id;
    private String parentId;
    private TransactionType type;
    private double amount;
    private String description;
    private String collectionId;
    private LocalDateTime createdAt;
}
