package org.app.springapp.service;

public interface FileStorageService {
    public String saveBase64Image(String base64);
    public boolean deleteFile(String url);
}
