package org.app.springapp.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "messages")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Message {
    @Id
    @NotBlank
    private String id;

    @NotBlank
    private String fromParentId;

    @NotBlank
    private String toParentId;

    @Column(columnDefinition = "TEXT")
    @NotBlank
    private String content;

    @NotNull
    private LocalDateTime createdAt;

    private boolean read;
}