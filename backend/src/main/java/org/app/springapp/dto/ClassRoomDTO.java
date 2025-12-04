package org.app.springapp.dto;

import lombok.*;
import java.time.*;

@Data
public class ClassRoomDTO {
    private String id;
    private String name;
    private String code;
    private String treasurerId;
    private Boolean isBlocked;
    private LocalDateTime createdAt;
}
