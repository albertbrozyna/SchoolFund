package org.app.springapp.repository;

import org.app.springapp.model.ChatMessage;
import org.app.springapp.model.ClassCollection;
import org.springframework.data.mongodb.repository.MongoRepository;

public interface ChatMessageRepository extends MongoRepository<ChatMessage,String> {


}
