package org.app.springapp.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "pending_approvals")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class PendingApproval {
    @Id
    @NotBlank
    private String id;

    @NotBlank
    private String childId;

    @NotBlank
    private String classId;

    @NotNull
    private LocalDateTime requestedAt;
}