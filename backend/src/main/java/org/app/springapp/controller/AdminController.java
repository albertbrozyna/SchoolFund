package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;
import org.app.springapp.service.ChildService;
import org.app.springapp.service.ClassCollectionService;
import org.app.springapp.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserService userService;
    private final ChildService childService;
    private final ClassCollectionService collectionService;


    @PatchMapping("/users/{userId}/block")
    public ResponseEntity<Void> blockUser(@PathVariable String userId) {
        userService.blockUser(userId);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/users/{userId}/unblock")
    public ResponseEntity<Void> unblockUser(@PathVariable String userId) {
        userService.unblockUser(userId);
        return ResponseEntity.ok().build();
    }


    @PatchMapping("/children/{childId}/block")
    public ResponseEntity<Void> blockChild(@PathVariable String childId) {
        childService.setChildBlockStatus(childId, true);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/children/{childId}/unblock")
    public ResponseEntity<Void> unblockChild(@PathVariable String childId) {
        childService.setChildBlockStatus(childId, false);
        return ResponseEntity.ok().build();
    }


    @PatchMapping("/collections/{collectionId}/block")
    public ResponseEntity<Void> blockCollection(@PathVariable String collectionId) {
        collectionService.setCollectionBlockStatus(collectionId, true);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/collections/{collectionId}/unblock")
    public ResponseEntity<Void> unblockCollection(@PathVariable String collectionId) {
        collectionService.setCollectionBlockStatus(collectionId, false);
        return ResponseEntity.ok().build();
    }
}