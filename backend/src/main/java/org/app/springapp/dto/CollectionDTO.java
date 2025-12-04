package org.app.springapp.dto;

import lombok.*;
import java.time.*;

@Data
public class CollectionDTO {
    private String id;
    private String classId;
    private String name;
    private String description;
    private double amountPerChild;
    private String iban;
    private String image;
    private LocalDate dueDate;
    private LocalDateTime createdAt;
    private boolean active;
    private Boolean isBlocked;
}
