package org.app.springapp.service.impl;

import org.app.springapp.entity.*;
import org.app.springapp.exception.NotFoundException;
import org.app.springapp.repository.*;
import org.app.springapp.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class MessageServiceImpl implements MessageService {
    private final MessageRepository repo;

    @Override
    public List<Message> getForParent(String parentId) {
        return repo.findByFromParentIdOrToParentId(parentId, parentId);
    }

    @Override
    public Message send(Message message) {
        if (message.getId() == null) {
            message.setId(UUID.randomUUID().toString());
        }
        message.setCreatedAt(LocalDateTime.now());
        message.setRead(false);
        return repo.save(message);
    }

    @Override
    public void markAsRead(String messageId) {
        Message msg = repo.findById(messageId)
            .orElseThrow(() -> new NotFoundException("Message not found: " + messageId));
        msg.setRead(true);
        repo.save(msg);
    }
}
