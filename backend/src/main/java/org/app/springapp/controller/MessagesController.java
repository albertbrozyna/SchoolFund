package org.app.springapp.controller;

import org.app.springapp.entity.Message;
import org.app.springapp.service.MessageService;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import java.util.List;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessagesController {

    private final MessageService messageService;

    // GET /api/messages?parentId=...
    @GetMapping
    public List<Message> getMessages(@RequestParam String parentId) {
        return messageService.getForParent(parentId);
    }

    // POST /api/messages
    @PostMapping
    public Message send(@RequestBody Message m) {
        return messageService.send(m);
    }

    // PATCH /api/messages/{id}/read
    @PatchMapping("/{id}/read")
    public void markRead(@PathVariable String id) {
        messageService.markAsRead(id);
    }
}
