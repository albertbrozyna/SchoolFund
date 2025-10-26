package org.app.springapp.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Chat {
    private String id; // np. UUID
    private List<ChatMessage> messages = new ArrayList<>();
    private Set<String> participants = new HashSet<>();
}
