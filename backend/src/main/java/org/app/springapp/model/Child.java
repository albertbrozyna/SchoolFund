package org.app.springapp.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDate;

@Document(collection = "children")
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class Child {
    @Id
    private String id;
    private String parentId;
    private String firstName;
    private String lastName;
    private LocalDate dateOfBirth;
    String avatarUrl;
    private String classId; // ID of class that child is assigned
    private String requestedJoinToClass;
    @Builder.Default
    private boolean blocked = false;
}
