package org.app.springapp.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.CreateChildRequest;
import org.app.springapp.dto.CreateChildResponse;
import org.app.springapp.model.User;
import org.app.springapp.service.ChildService;
import org.app.springapp.service.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.Objects;
import java.util.Optional;

import static org.app.springapp.common.constants.AppConstants.AVATARS_DIR;

@RequestMapping("/api/v1/user")
@RestController
@RequiredArgsConstructor
public class UserController {
    private final UserService userService;
    private final ChildService childService;

    @GetMapping
    public ResponseEntity<User> getUser(@RequestParam String userId) {
        return ResponseEntity.status(HttpStatus.OK).body(userService.getUser(userId));
    }


    @PostMapping(value = "/{parentId}/children", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<CreateChildResponse> createChild(
            @PathVariable String parentId,
            @RequestPart("data") @Valid CreateChildRequest request,
            // Avatar is required for child
            @RequestPart(value = "avatar", required = true) MultipartFile avatar
    ) {
        CreateChildResponse response = childService.createChild(parentId, request, avatar);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }




    @PutMapping("/update")
    public ResponseEntity<User> updateUser(@RequestBody User user) {
        User updated = userService.updateUser(user);
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/upload-avatar")
    public ResponseEntity<String> uploadAvatar(
            @RequestParam("avatar") MultipartFile avatar,
            @RequestParam("userId") String userId
    ) {
        try {
            if (avatar.isEmpty()) {
                return ResponseEntity.badRequest().body("No file uploaded");
            }

            User user = userService.getUser(userId);
            if (user == null) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
            }

            Path avatarsPath = Paths.get(AVATARS_DIR);
            if (!Files.exists(avatarsPath)) {
                Files.createDirectories(avatarsPath);
            }

            String originalFilename = StringUtils.cleanPath(Objects.requireNonNull(avatar.getOriginalFilename()));
            String fileExtension = "";

            int dotIndex = originalFilename.lastIndexOf('.');
            if (dotIndex >= 0) {
                fileExtension = originalFilename.substring(dotIndex);
            }

            String newFilename = userId + fileExtension;
            Path targetPath = avatarsPath.resolve(newFilename);

            Files.copy(avatar.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);

            String avatarUrl = "/api/v1/client/avatar/" + userId;
            user.setAvatarUrl(avatarUrl);
            userService.updateUser(user);

            return ResponseEntity.ok(avatarUrl);

        } catch (IOException e) {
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
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).build();
        }
    }
}
