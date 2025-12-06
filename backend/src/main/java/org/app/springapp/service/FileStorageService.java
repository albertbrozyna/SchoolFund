package org.app.springapp.service;

public interface FileStorageService {
    String saveBase64Image(String base64);
    void deleteFile(String url);
    String saveBase64CollectionImage(String base64);
}
