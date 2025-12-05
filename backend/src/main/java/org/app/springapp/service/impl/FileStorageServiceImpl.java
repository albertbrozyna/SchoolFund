package org.app.springapp.service.impl;

import lombok.RequiredArgsConstructor;
import org.app.springapp.service.FileStorageService;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.FileOutputStream;
import java.util.Base64;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class FileStorageServiceImpl implements FileStorageService {
    private final String uploadPath = System.getProperty("user.dir") + "/uploads/avatars/";

    @Override
    public String saveBase64Image(String base64) {
        try {
            if (base64 == null || !base64.contains(",")) return null;

            String[] parts = base64.split(",");
            String metadata = parts[0];
            String data = parts[1];

            String extension = metadata.contains("png") ? "png" :
                    metadata.contains("jpg") || metadata.contains("jpeg") ? "jpg" : "png";

            byte[] decoded = Base64.getDecoder().decode(data);
            String filename = UUID.randomUUID() + "." + extension;

            File dir = new File(uploadPath);
            if (!dir.exists()) dir.mkdirs();

            File file = new File(uploadPath + filename);

            try (FileOutputStream fos = new FileOutputStream(file)) {
                fos.write(decoded);
            }

            return "/uploads/avatars/" + filename;

        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    @Override
    public boolean deleteFile(String url) {
        try {
            if (url == null || !url.startsWith("/uploads/avatars/")) return false;

            String uploadBase = System.getProperty("user.dir") + "/uploads/avatars/";
            String filename = url.replace("/uploads/avatars/", "");

            File file = new File(uploadBase + filename);
            if (file.exists()) {
                return file.delete();
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return false;
    }
}
