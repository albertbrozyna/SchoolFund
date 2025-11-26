package org.app.springapp.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Document("chats")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Chat {
    @Id
    private String id;

    private String name;
    private boolean isGroup;
    private String relatedClassId;
    @Builder.Default
    private List<String> messagesIds = new ArrayList<>();
    @Builder.Default
    private Set<String> participants = new HashSet<>();
}