package org.app.springapp.dto;

import lombok.*;
import java.time.*;

@Data
public class MessageDTO {
    private String id;
    private String fromParentId;
    private String toParentId;
    private String content;
    private LocalDateTime createdAt;
    private boolean read;
}
