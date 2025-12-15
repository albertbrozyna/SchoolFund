package org.app.springapp.service;

import org.app.springapp.entity.CollectionAttachment;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;

public interface CollectionAttachmentService {
    List<CollectionAttachment> list(String collectionId);
    CollectionAttachment upload(String collectionId, String parentId, MultipartFile file);
    void delete(String collectionId, String attachmentId, String parentId);
}
