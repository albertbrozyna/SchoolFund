package org.app.springapp.dto;

import lombok.*;
import java.time.*;

@Data
public class PaymentDTO {
    private String id;
    private String collectionId;
    private String childId;
    private String description;
    private String paidByParentId;
    private double amount;
    private LocalDateTime createdAt;
}
