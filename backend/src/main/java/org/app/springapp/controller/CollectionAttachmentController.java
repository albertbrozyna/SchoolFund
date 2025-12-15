package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;
import org.app.springapp.entity.CollectionAttachment;
import org.app.springapp.service.CollectionAttachmentService;
import org.app.springapp.service.ParentService;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.List;

@RestController
@RequestMapping("/api/collections")
@RequiredArgsConstructor
public class CollectionAttachmentController {

    private final CollectionAttachmentService attachmentService;
    private final ParentService parentService;

    @GetMapping("/{id}/attachments")
    public List<CollectionAttachment> list(@PathVariable("id") String collectionId) {
        return attachmentService.list(collectionId);
    }

    @PostMapping("/{id}/attachments")
    public CollectionAttachment upload(
            @PathVariable("id") String collectionId,
            @RequestPart("file") MultipartFile file
    ) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getName())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not authenticated");
        }

        String parentEmail = auth.getName();
        String parentId = parentService.getByEmail(parentEmail).getId();

        return attachmentService.upload(collectionId, parentId, file);
    }

    @DeleteMapping("/{collectionId}/attachments/{attachmentId}")
    public void delete(
            @PathVariable String collectionId,
            @PathVariable String attachmentId
    ) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || !auth.isAuthenticated() || "anonymousUser".equals(auth.getName())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Not authenticated");
        }

        String parentEmail = auth.getName();
        String parentId = parentService.getByEmail(parentEmail).getId();

        attachmentService.delete(collectionId, attachmentId, parentId);
    }
}
