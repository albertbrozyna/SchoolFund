package org.app.springapp.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.child.ChildResponse;
import org.app.springapp.dto.child.CreateChildRequest;
import org.app.springapp.dto.child.CreateChildResponse;
import org.app.springapp.dto.child.UpdateChildRequest;
import org.app.springapp.service.ChildService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/v1/children")
@RequiredArgsConstructor
public class ChildController {

    private final ChildService childService;

    // --- GET ENDPOINTS ---

    // Get all children for a specific user (parent)
    @GetMapping("/users/{userId}/children")
    public ResponseEntity<List<ChildResponse>> getUserChildren(@PathVariable String userId) {
        return ResponseEntity.ok(childService.getAllChildrenByParentId(userId));
    }

    // Get all children assigned to a specific class
    @GetMapping("/classes/{classId}/children")
    public ResponseEntity<List<ChildResponse>> getClassChildren(@PathVariable String classId) {
        return ResponseEntity.ok(childService.getChildrenByClassId(classId));
    }

    // --- MODIFICATION ENDPOINTS ---

    @PostMapping(value = "/users/{parentId}/children", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CreateChildResponse> createChild(
            @PathVariable String parentId,
            @RequestPart("data") @Valid CreateChildRequest request,
            @RequestPart(value = "avatar") MultipartFile avatar
    ) {
        CreateChildResponse response = childService.createChild(parentId, request, avatar);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping(value = "/children/{childId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CreateChildResponse> updateChild(
            @PathVariable String childId,
            @RequestPart(value = "data", required = false) UpdateChildRequest request,
            @RequestPart(value = "avatar", required = false) MultipartFile avatar
    ) {
        UpdateChildRequest safeRequest = (request != null) ? request : new UpdateChildRequest(null, null, null);

        CreateChildResponse response = childService.updateChild(childId, safeRequest, avatar);
        return ResponseEntity.ok(response);
    }

    @DeleteMapping("/children/{childId}")
    public ResponseEntity<Void> deleteChild(@PathVariable String childId) {
        childService.deleteChild(childId);
        return ResponseEntity.noContent().build();
    }

    // --- CLASS ASSIGNMENT ENDPOINTS ---

    @PatchMapping("/children/{childId}/classes/{classCode}")
    public ResponseEntity<Void>  requestJoinChildToClass(
            @PathVariable String childId,
            @PathVariable String classCode
    ) {
        childService.requestJoinChildToClass(childId, classCode);
        return ResponseEntity.ok().build();
    }

    @PatchMapping("/children/{childId}/classes/{classCode}/cancel")
    public ResponseEntity<Void>  cancelRequestJoinChildToClass(
            @PathVariable String childId,
            @PathVariable String classCode
    ) {
        childService.cancelRequestJoinChildToClass(childId, classCode);
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/children/{childId}/classes")
    public ResponseEntity<Void> removeFromClass(@PathVariable String childId) {
        childService.removeChildFromClass(childId);
        return ResponseEntity.noContent().build();
    }
}