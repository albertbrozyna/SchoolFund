package org.app.springapp.service;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.CreateChildRequest;
import org.app.springapp.dto.CreateChildResponse;
import org.app.springapp.model.Child;
import org.app.springapp.model.User;
import org.app.springapp.repository.ChildRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ChildService {
    private final ChildRepository childRepository;
    private  final  FileStorageService fileStorageService;
    private final UserService userService;

    @Transactional
    public CreateChildResponse createChild(String parentId, CreateChildRequest childRequest, MultipartFile avatar) {
        // Get parent
        User parent = userService.getUser(parentId);
        String avatarUrl = null;

        if (avatar != null && !avatar.isEmpty()) {
            String fileName = fileStorageService.saveFile(avatar);
            avatarUrl = "http://localhost:8080/uploads/" + fileName;
        }
        Child child = Child.builder().firstName(childRequest.firstName()).lastName(childRequest.lastName()).
                dateOfBirth(childRequest.birthDate()).avatarUrl(avatarUrl).parentId(parentId).build();
        Child savedChild = childRepository.save(child);

        // Add child to parent
        List<String> parentChildren = parent.getChildrenIds();

        if (parentChildren == null) {
            parentChildren = new ArrayList<>();
        }

        parentChildren.add(savedChild.getId());
        parent.setChildrenIds(parentChildren);
        userService.saveUser(parent);
        return new CreateChildResponse(savedChild.getId(),savedChild.getFirstName(),savedChild.getLastName(),savedChild.getAvatarUrl(),savedChild.getDateOfBirth());
    }

}
