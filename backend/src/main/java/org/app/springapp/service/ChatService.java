package org.app.springapp.service;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.UserSearchResponse;
import org.app.springapp.exception.ChatNotFoundException;
import org.app.springapp.exception.DeleteClassChatException;
import org.app.springapp.exception.UserNotAuthorizedException;
import org.app.springapp.model.Chat;
import org.app.springapp.model.ChatMessage;
import org.app.springapp.model.SchoolClass;
import org.app.springapp.model.User;
import org.app.springapp.repository.ChatMessageRepository;
import org.app.springapp.repository.ChatRepository;
import org.app.springapp.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ChatService {

    private final ChatRepository chatRepository;
    private final UserRepository userRepository;
    private final ChatMessageService chatMessageService;
    private final UserService userService;
    private final ChatMessageRepository chatMessageRepository;

    public List<UserSearchResponse> searchUsers(String query, String currentUserId) {
        if (query == null || query.length() < 3) {
            return new ArrayList<>();
        }

        return userRepository.searchUsers(query).stream()
                .filter(u -> !u.getId().equals(currentUserId)) // Do not show yourself
                .map(u -> new UserSearchResponse(u.getId(), u.getFirstName(), u.getLastName(), u.getEmail(), u.getAvatarUrl()))
                .collect(Collectors.toList());
    }

    public List<Chat> getUserChats(String userId) {
        return chatRepository.findByParticipantsContains(userId);
    }

    public List<ChatMessage> getChatHistory(String chatId, String userId) {
        Chat chat = getChatById(chatId);
        if (!chat.getParticipants().contains(userId)) {
            throw new UserNotAuthorizedException("You are not a participant of this chat");
        }
        return chatMessageService.getMessagesForChat(chatId);
    }

    @Transactional
    public ChatMessage sendMessage(String chatId, String senderId, String content) {
        Chat chat = getChatById(chatId);
        if (!chat.getParticipants().contains(senderId)) {
            throw new UserNotAuthorizedException("You are not a participant of this chat");
        }

        ChatMessage savedMsg = chatMessageService.saveMessage(chatId, senderId, content);

        if (chat.getMessagesIds() == null) chat.setMessagesIds(new ArrayList<>());
        chat.getMessagesIds().add(savedMsg.getId());
        chatRepository.save(chat);

        return savedMsg;
    }

    @Transactional
    public Chat createChat(String creatorId, List<String> participantIds, String name) {
        Set<String> participants = new HashSet<>(participantIds);
        participants.add(creatorId);

        boolean isGroup = participants.size() > 2;

        Chat chat = Chat.builder()
                .name(isGroup ? name : null) // Name only for group
                .isGroup(isGroup)
                .participants(participants)
                .build();

        return chatRepository.save(chat);
    }

    @Transactional
    public void createOrUpdateClassChat(SchoolClass schoolClass) {
        Optional<Chat> existingChat = chatRepository.findByRelatedClassId(schoolClass.getClassId());

        Set<String> participants = new HashSet<>();

        participants.add(schoolClass.getTreasurerId());

        List<User>parents = userService.getParentsByChildrenIds(schoolClass.getChildrenIds());

        List<String>parentsIds = parents.stream().map(User::getId).toList();

        participants.addAll(parentsIds);

        Chat chat;
        if (existingChat.isPresent()) {
            chat = existingChat.get();
            chat.getParticipants().addAll(participants);
            chat.setName("Class: " + schoolClass.getName());
        } else {
            chat = Chat.builder()
                    .name("Class: " + schoolClass.getName())
                    .isGroup(true)
                    .relatedClassId(schoolClass.getClassId())
                    .participants(participants)
                    .build();
        }
        chatRepository.save(chat);
    }

    // Delete message
    @Transactional
    public void deleteMessage(String messageId, String userId) {
        ChatMessage message = chatMessageRepository.findById(messageId)
                .orElseThrow(() -> new RuntimeException("Message not found"));

        if (!message.getSenderId().equals(userId)) {
            throw new UserNotAuthorizedException("You can only delete your own messages");
        }

        Chat chat = chatRepository.findById(message.getChatId()).orElse(null);
        if (chat != null && chat.getMessagesIds() != null) {
            chat.getMessagesIds().remove(messageId);
            chatRepository.save(chat);
        }

        chatMessageRepository.delete(message);
    }

    // Delete chat
    @Transactional
    public void deleteChat(String chatId, String userId) {
        Chat chat = getChatById(chatId);

        if (!chat.getParticipants().contains(userId)) {
            throw new UserNotAuthorizedException("You are not a participant of this chat");
        }

        if (chat.getRelatedClassId() != null) {
            throw new DeleteClassChatException("Class chats cannot be deleted manually. Delete the class instead.");
        }

        chatMessageRepository.deleteAllByChatId(chatId);
        chatRepository.delete(chat);
    }

    // Delete class chat
    @Transactional
    public void deleteChatByClassId(String classId) {
        Optional<Chat> chatOptional = chatRepository.findByRelatedClassId(classId);

        if (chatOptional.isPresent()) {
            Chat chat = chatOptional.get();
            // Delete messages
            chatMessageRepository.deleteAllByChatId(chat.getId());
            // Delete chat
            chatRepository.delete(chat);
        }
    }

    private Chat getChatById(String chatId) {
        return chatRepository.findById(chatId)
                .orElseThrow(() -> new ChatNotFoundException("Chat not found"));
    }
}