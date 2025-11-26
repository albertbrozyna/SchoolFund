package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.CreateChatRequest;
import org.app.springapp.dto.UserSearchResponse;
import org.app.springapp.dto.chat.SendMessageRequest;
import org.app.springapp.model.Chat;
import org.app.springapp.model.ChatMessage;
import org.app.springapp.service.ChatService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/chats")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;

    @GetMapping("/users/search")
    public ResponseEntity<List<UserSearchResponse>> searchUsers(@RequestParam String query, @RequestParam String userId) {
        return ResponseEntity.ok(chatService.searchUsers(query, userId));
    }

    @GetMapping("/my/{userId}")
    public ResponseEntity<List<Chat>> getUserChats(@PathVariable String userId) {
        return ResponseEntity.ok(chatService.getUserChats(userId));
    }

    @GetMapping("/{chatId}/messages")
    public ResponseEntity<List<ChatMessage>> getChatMessages(@PathVariable String chatId, @RequestParam String userId) {
        return ResponseEntity.ok(chatService.getChatHistory(chatId, userId));
    }

    @PostMapping
    public ResponseEntity<Chat> createChat(@RequestBody CreateChatRequest request, @RequestParam String userId) {
        return ResponseEntity.ok(chatService.createChat(userId, request.participantIds(), request.name()));
    }

    @PostMapping("/{chatId}/messages")
    public ResponseEntity<ChatMessage> sendMessage(
            @PathVariable String chatId,
            @RequestBody SendMessageRequest request,
            @RequestParam String userId
    ) {
        return ResponseEntity.ok(chatService.sendMessage(chatId, userId, request.content()));
    }

    @DeleteMapping("/messages/{messageId}")
    public ResponseEntity<Void> deleteMessage(
            @PathVariable String messageId,
            @RequestParam String userId
    ) {
        chatService.deleteMessage(messageId, userId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{chatId}")
    public ResponseEntity<Void> deleteChat(
            @PathVariable String chatId,
            @RequestParam String userId
    ) {
        chatService.deleteChat(chatId, userId);
        return ResponseEntity.noContent().build();
    }
}