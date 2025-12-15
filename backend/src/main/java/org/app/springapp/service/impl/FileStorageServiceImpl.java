package org.app.springapp.service.impl;

import lombok.RequiredArgsConstructor;
import org.app.springapp.common.constants.AppConstants;
import org.app.springapp.dto.StoredFile;
import org.app.springapp.service.FileStorageService;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.io.FileOutputStream;
import java.nio.file.Files;
import java.util.Base64;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class FileStorageServiceImpl implements FileStorageService {

    private final String avatarsPath =
            System.getProperty("user.dir") + "/" + AppConstants.AVATARS_DIR + "/";

    private final String collectionsPath =
            System.getProperty("user.dir") + "/" + AppConstants.COLLECTIONS_DIR + "/";

    private final String attachmentsBasePath =
            System.getProperty("user.dir") + "/" + AppConstants.COLLECTION_ATTACHMENTS_DIR + "/";

    @Override
    public String saveBase64Image(String base64) {
        return saveBase64ToFolder(base64, avatarsPath, "/uploads/avatars/");
    }

    @Override
    public String saveBase64CollectionImage(String base64) {
        return saveBase64ToFolder(base64, collectionsPath, "/uploads/collections/");
    }

    private String saveBase64ToFolder(String base64, String targetFolder, String publicUrlPrefix) {
        try {
            if (base64 == null || !base64.contains(",")) return null;

            String[] parts = base64.split(",");
            String metadata = parts[0];
            String data = parts[1];

            String extension = metadata.contains("png") ? "png" :
                    (metadata.contains("jpg") || metadata.contains("jpeg")) ? "jpg" : "png";

            byte[] decoded = Base64.getDecoder().decode(data);
            String filename = UUID.randomUUID() + "." + extension;

            File dir = new File(targetFolder);
            if (!dir.exists()) dir.mkdirs();

            File file = new File(targetFolder + filename);
            try (FileOutputStream fos = new FileOutputStream(file)) {
                fos.write(decoded);
            }

            return publicUrlPrefix + filename;

        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }

    @Override
    public void deleteFile(String url) {
        try {
            if (url == null) return;

            String basePath;
            if (url.startsWith("/uploads/avatars/")) {
                basePath = avatarsPath;
            } else if (url.startsWith("/uploads/collections/")) {
                basePath = collectionsPath;
            } else if (url.startsWith("/uploads/collection-attachments/")) {
                basePath = attachmentsBasePath;
            } else {
                return;
            }

            String filename = url.replace("/uploads/avatars/", "")
                    .replace("/uploads/collections/", "")
                    .replace("/uploads/collection-attachments/", "");

            File file = new File(basePath + filename);

            if (file.exists()) {
                file.delete();
            }

        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Override
    public StoredFile saveCollectionAttachment(String collectionId, MultipartFile file) {
        try {
            if (file == null || file.isEmpty()) return null;

            String targetFolder = attachmentsBasePath + collectionId + "/";
            File dir = new File(targetFolder);
            if (!dir.exists()) dir.mkdirs();

            String originalName = file.getOriginalFilename() == null ? "file" : file.getOriginalFilename();
            String ext = "";

            int dot = originalName.lastIndexOf('.');
            if (dot >= 0 && dot < originalName.length() - 1) ext = originalName.substring(dot + 1);

            String storedName = UUID.randomUUID() + (ext.isBlank() ? "" : "." + ext);
            File out = new File(targetFolder + storedName);

            Files.write(out.toPath(), file.getBytes());

            String url = "/uploads/collection-attachments/" + collectionId + "/" + storedName;

            return new StoredFile(
                    storedName,
                    url,
                    file.getSize(),
                    file.getContentType(),
                    originalName
            );
        } catch (Exception e) {
            e.printStackTrace();
            return null;
        }
    }
}
