package org.app.springapp.dto;

import lombok.*;
import java.time.*;

@Data
public class WithdrawalDTO {
    private String id;
    private String madeByParentId;
    private LocalDateTime createdAt;
    private double amount;
    private String description;
    private String childId;
    private String collectionId;
}
