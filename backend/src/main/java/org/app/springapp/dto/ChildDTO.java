package org.app.springapp.dto;

import lombok.*;
import java.time.*;

@Data
public class ChildDTO {
    private String id;
    private String parentId;
    private String name;
    private String avatar;
    private LocalDate dateOfBirth;
    private String classId;
    private Boolean approved;
    private LocalDateTime createdAt;
}
