package org.app.springapp.dto;

import lombok.*;
import java.time.*;

@Data
public class ParentDTO {
    private String id;
    private String name;
    private String avatar;
    private String email;
    private double balance;
    private Boolean isAdmin;
    private Boolean isBlocked;
    private LocalDateTime createdAt;
    private LocalDate dateOfBirth;
    private String phone;
}
