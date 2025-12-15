package org.app.springapp.service.impl;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.StoredFile;
import org.app.springapp.entity.Collection;
import org.app.springapp.entity.CollectionAttachment;
import org.app.springapp.exception.NotFoundException;
import org.app.springapp.repository.CollectionAttachmentRepository;
import org.app.springapp.repository.CollectionRepository;
import org.app.springapp.repository.ClassRoomRepository;
import org.app.springapp.service.CollectionAttachmentService;
import org.app.springapp.service.FileStorageService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CollectionAttachmentServiceImpl implements CollectionAttachmentService {

    private final CollectionAttachmentRepository attachmentRepo;
    private final CollectionRepository collectionRepo;
    private final ClassRoomRepository classRoomRepo;
    private final FileStorageService fileStorageService;

    @Override
    public List<CollectionAttachment> list(String collectionId) {
        return attachmentRepo.findByCollectionIdOrderByCreatedAtDesc(collectionId);
    }

    @Override
    public CollectionAttachment upload(String collectionId, String parentId, org.springframework.web.multipart.MultipartFile file) {
        Collection col = collectionRepo.findById(collectionId)
                .orElseThrow(() -> new NotFoundException("Collection not found"));

        var classRoom = classRoomRepo.findById(col.getClassId())
                .orElseThrow(() -> new NotFoundException("Class not found"));
        if (classRoom.getTreasurerId() == null || !classRoom.getTreasurerId().equals(parentId)) {
            throw new RuntimeException("Forbidden: only treasurer can upload attachments");
        }

        StoredFile stored = fileStorageService.saveCollectionAttachment(collectionId, file);
        if (stored == null) throw new RuntimeException("Failed to store file");

        CollectionAttachment a = new CollectionAttachment();
        a.setId(UUID.randomUUID().toString());
        a.setCollectionId(collectionId);
        a.setFilename(stored.getOriginalName());
        a.setStoredName(stored.getStoredName());
        a.setUrl(stored.getUrl());
        a.setContentType(stored.getContentType());
        a.setSize(stored.getSize());
        a.setUploadedByParentId(parentId);
        a.setCreatedAt(LocalDateTime.now());

        return attachmentRepo.save(a);
    }

    @Override
    public void delete(String collectionId, String attachmentId, String parentId) {
        CollectionAttachment attachment = attachmentRepo.findById(attachmentId)
                .orElseThrow(() -> new NotFoundException("Attachment not found"));

        if (!attachment.getCollectionId().equals(collectionId)) {
            throw new RuntimeException("Attachment does not belong to this collection");
        }

        Collection col = collectionRepo.findById(collectionId)
                .orElseThrow(() -> new NotFoundException("Collection not found"));

        var classRoom = classRoomRepo.findById(col.getClassId())
                .orElseThrow(() -> new NotFoundException("Class not found"));

        if (!parentId.equals(classRoom.getTreasurerId())) {
            throw new RuntimeException("Forbidden: only treasurer can delete attachments");
        }

        String url = attachment.getUrl();
        fileStorageService.deleteFile(url);
        attachmentRepo.delete(attachment);
    }
}
