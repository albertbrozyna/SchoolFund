package org.app.springapp.service;

import lombok.RequiredArgsConstructor;
import org.app.springapp.model.ChatMessage;
import org.app.springapp.repository.ChatMessageRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChatMessageService {
    private final ChatMessageRepository chatMessageRepository;

    public ChatMessage saveMessage(String chatId, String senderId, String content) {
        ChatMessage message = ChatMessage.builder()
                .chatId(chatId)
                .senderId(senderId)
                .content(content)
                .timestamp(LocalDateTime.now())
                .build();
        return chatMessageRepository.save(message);
    }

    public List<ChatMessage> getMessagesForChat(String chatId) {
        return chatMessageRepository.findAllByChatIdOrderByTimestampAsc(chatId);
    }
}