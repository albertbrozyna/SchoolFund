package org.app.springapp.dto;

import lombok.*;
import java.time.*;

@Data
public class PendingApprovalDTO {
    private String id;
    private String childId;
    private String classId;
    private LocalDateTime requestedAt;
}
