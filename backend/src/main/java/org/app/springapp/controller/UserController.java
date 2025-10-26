package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;
import org.app.springapp.model.User;
import org.app.springapp.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.Optional;

@RequestMapping("/api/v1/client")
@RestController
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;

    // 📁 Zmieniony folder zapisu
    private final String AVATARS_DIR = "uploads/avatars";

    @GetMapping
    public ResponseEntity<User> getUserInfo(@RequestParam String clientId) {
        return ResponseEntity.status(HttpStatus.OK).body(userService.getUser(clientId));
    }
//
//    @PutMapping("/update")
//    public ResponseEntity<User> updateUser(@RequestBody User user) {
//        User updated = userService.updateUser(user);
//        return ResponseEntity.ok(updated);
//    }

    @PostMapping("/upload-avatar")
    public ResponseEntity<String> uploadAvatar(
            @RequestParam("avatar") MultipartFile avatar,
            @RequestParam("clientId") String clientId
    ) {
        try {
            if (avatar.isEmpty()) {
                return ResponseEntity.badRequest().body("No file uploaded");
            }

            User user = userService.getUser(clientId);
            if (user == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
            }

            Path avatarsPath = Paths.get(AVATARS_DIR);
            if (!Files.exists(avatarsPath)) {
                Files.createDirectories(avatarsPath);
            }

            String originalFilename = StringUtils.cleanPath(avatar.getOriginalFilename());
            String fileExtension = "";

            int dotIndex = originalFilename.lastIndexOf('.');
            if (dotIndex >= 0) {
                fileExtension = originalFilename.substring(dotIndex);
            }

            String newFilename = clientId + fileExtension;
            Path targetPath = avatarsPath.resolve(newFilename);

            Files.copy(avatar.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            String avatarUrl = "/api/v1/client/avatar/" + clientId;
            user.setAvatarUrl(avatarUrl);
//            userService.updateUser(user);

            return ResponseEntity.ok(avatarUrl);

        } catch (IOException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to save avatar");
        }
    }

    @GetMapping("/avatar/{clientId}")
    public ResponseEntity<byte[]> getAvatar(@PathVariable String clientId) {
        try {
            Path avatarsPath = Paths.get(AVATARS_DIR);
            DirectoryStream<Path> stream = Files.newDirectoryStream(avatarsPath, clientId + ".*");

            Path avatarFile = null;
            for (Path path : stream) {
                avatarFile = path;
                break;
            }

            if (avatarFile == null || !Files.exists(avatarFile)) {
                return ResponseEntity.notFound().build();
            }

            String contentType = Files.probeContentType(avatarFile);
            byte[] imageBytes = Files.readAllBytes(avatarFile);

            return ResponseEntity.ok()
                    .header("Content-Type", contentType)
                    .body(imageBytes);

        } catch (IOException e) {
            e.printStackTrace();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }

    @GetMapping("/dietitian")
    public ResponseEntity<String> getUserDietician(@RequestParam String clientId){
        Optional<User> user = userService.getUserDietician(clientId);
        if(user.isEmpty()) return ResponseEntity.status(HttpStatus.OK).body("Not assigned");
        String name = "Dr. " + user.get().getFirstName() + " " + user.get().getLastName();
        return ResponseEntity.status(HttpStatus.OK).body(name);
    }

}
