package org.app.springapp.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "collection_attachments")
public class CollectionAttachment {
    @Id
    private String id;

    @NotBlank
    private String collectionId;

    @NotBlank
    private String filename;

    @NotBlank
    private String storedName;

    @NotBlank
    private String url;

    private String contentType;
    private long size;

    @NotBlank
    private String uploadedByParentId;

    private LocalDateTime createdAt;
}
