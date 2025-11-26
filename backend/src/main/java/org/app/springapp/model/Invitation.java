package org.app.springapp.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.app.springapp.common.enums.InvitationStatus;
import org.app.springapp.common.enums.TargetType;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.LocalDateTime;

@Document("invitations")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Invitation {

    @Id
    private String id;
    private String senderId;
    private String receiverId;      // Receiver id
    private String receiverEmail;   // Receiver email
    private String targetId;        // Class id
    private TargetType targetType;      // Type where we want to join, now only class
    @Builder.Default
    private InvitationStatus status = InvitationStatus.PENDING;
    @Builder.Default
    private LocalDateTime sentAt = LocalDateTime.now();
    private LocalDateTime respondedAt;
}
