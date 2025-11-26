package org.app.springapp.dto;

import java.util.List;

public record CreateChatRequest(
        String name,
        List<String> participantIds
) {}