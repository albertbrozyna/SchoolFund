package org.app.springapp.service;

import org.app.springapp.dto.StoredFile;
import org.springframework.web.multipart.MultipartFile;

public interface FileStorageService {
    String saveBase64Image(String base64);
    void deleteFile(String url);
    String saveBase64CollectionImage(String base64);
    StoredFile saveCollectionAttachment(String collectionId, MultipartFile file);
}
