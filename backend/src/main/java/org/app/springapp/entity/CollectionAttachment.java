package org.app.springapp.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "collection_attachments")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CollectionAttachment {
    @Id
    private String id;

    private String collectionId;
    private String filename;
    private String contentType;

    @Lob
    private byte[] data;

    private LocalDateTime uploadedAt;
}
