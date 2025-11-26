package org.app.springapp.model;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.List;

@Document(collection = "classes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SchoolClass {
    @Id
    private String classId;
    @NotBlank
    private String name;
    private String treasurerId; // ID of the user, class founder
    private Chat groupChat; // Class group chat
    private List<String> childrenIds;
    private String classCode; // Code of the class to join
    List<String>pendingRequestToClass;  // List of pending request request to class
    List<String> classCollections;  // List of class collections

}
