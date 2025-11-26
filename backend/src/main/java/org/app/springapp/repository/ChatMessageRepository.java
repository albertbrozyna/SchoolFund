package org.app.springapp.repository;

import org.app.springapp.model.ChatMessage;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ChatMessageRepository extends MongoRepository<ChatMessage,String> {
    List<ChatMessage> findAllByChatIdOrderByTimestampAsc(String chatId);

    void deleteAllByChatId(String chatId);
}
