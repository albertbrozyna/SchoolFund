package org.app.springapp.service;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.child.CreateChildRequest;
import org.app.springapp.dto.child.CreateChildResponse;
import org.app.springapp.dto.child.UpdateChildRequest;
import org.app.springapp.exception.InvalidClassCodeException;
import org.app.springapp.exception.SchoolClassNotFoundException;
import org.app.springapp.exception.child.ChildNotFoundException;
import org.app.springapp.model.Child;
import org.app.springapp.model.SchoolClass;
import org.app.springapp.model.User;
import org.app.springapp.repository.ChildRepository;
import org.app.springapp.repository.SchoolClassRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ChildService {
    private final ChildRepository childRepository;
    private  final  FileStorageService fileStorageService;
    private final UserService userService;
    private final SchoolClassRepository schoolClassRepository;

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

    @Transactional
    public CreateChildResponse updateChild(String childId, UpdateChildRequest request, MultipartFile avatar) {
        Child child = childRepository.findById(childId)
                .orElseThrow(() -> new RuntimeException("Child not found with id: " + childId));

        if (request.firstName() != null) child.setFirstName(request.firstName());
        if (request.lastName() != null) child.setLastName(request.lastName());
        if (request.birthDate() != null) child.setDateOfBirth(request.birthDate());

        if (avatar != null && !avatar.isEmpty()) {
            if (child.getAvatarUrl() != null) {
                String oldFileName = fileStorageService.extractFileNameFromUrl(child.getAvatarUrl());
                fileStorageService.deleteFile(oldFileName);
            }

            String fileName = fileStorageService.saveFile(avatar);
            String avatarUrl = "http://localhost:8080/uploads/" + fileName;
            child.setAvatarUrl(avatarUrl);
        }

        Child savedChild = childRepository.save(child);

        return new CreateChildResponse(
                savedChild.getId(),
                savedChild.getFirstName(),
                savedChild.getLastName(),
                savedChild.getAvatarUrl(),
                savedChild.getDateOfBirth()
        );
    }

    @Transactional
    public void deleteChild(String childId) {
        Child child = childRepository.findById(childId)
                .orElseThrow(() -> new RuntimeException("Child not found"));
        User parent = userService.getUser(child.getParentId());

        // Remove child from class
        String childSchoolClassId = child.getClassId();
        if(childSchoolClassId != null){
            Optional<SchoolClass> schoolClass = schoolClassRepository.getSchoolClassByClassId(child.getClassId());

            if(schoolClass.isEmpty()){
                throw new SchoolClassNotFoundException("School class with this id was not found");
            }

            SchoolClass childClass = schoolClass.get();
            List<String>childrenIds = childClass.getChildrenIds();
            if(childrenIds != null){
                childrenIds.remove(childId);
            }

            childClass.setChildrenIds(childrenIds);
            schoolClassRepository.save(childClass);
        }

        if (parent.getChildrenIds() != null) {
            parent.getChildrenIds().remove(childId);
            userService.saveUser(parent);
        }
        // Delete avatar from disk
        if (child.getAvatarUrl() != null) {
            String fileName = fileStorageService.extractFileNameFromUrl(child.getAvatarUrl());
            fileStorageService.deleteFile(fileName);
        }
        childRepository.delete(child);
    }

    @Transactional
    public void assignChildToClass(String childId, String classCode) {
        if(classCode.isEmpty()){
            throw new InvalidClassCodeException("Class code cannot be empty");
        }

        Optional<SchoolClass> schoolClass = schoolClassRepository.getSchoolClassByClassCode(classCode);

        if(schoolClass.isEmpty()){
            throw new InvalidClassCodeException("Class code is not assigned to any class");
        }

        SchoolClass childClass = schoolClass.get();

        // Find child with this id
        Child child = childRepository.findById(childId)
                .orElseThrow(() -> new ChildNotFoundException("Child with this if was not found"));

        // Set class id to children
        child.setClassId(childClass.getClassId());
        childRepository.save(child);

        List<String>childrenIds = childClass.getChildrenIds();

        if(childrenIds == null){
            childrenIds = new ArrayList<>();
        }

        childrenIds.add(child.getId());
        childClass.setChildrenIds(childrenIds);
        schoolClassRepository.save(childClass);
    }
    @Transactional
    public void removeChildFromClass(String childId) {
        Child child = childRepository.findById(childId)
                .orElseThrow(() -> new ChildNotFoundException("Child with this if was not found"));

        Optional<SchoolClass> schoolClass = schoolClassRepository.getSchoolClassByClassId(child.getClassId());

        if(schoolClass.isEmpty()){
            throw new SchoolClassNotFoundException("School class with this id was not found");
        }

        SchoolClass childClass = schoolClass.get();

        List<String>childrenIds = childClass.getChildrenIds();

        if(childrenIds != null){
            childrenIds.remove(childId);
        }

        childClass.setChildrenIds(childrenIds);
        schoolClassRepository.save(childClass);
        child.setClassId(null);

        childRepository.save(child);
    }

    public List<CreateChildResponse> getAllChildrenByParentId(String parentId) {
        return childRepository.findAllByParentId(parentId).stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Get all children in a class
    public List<CreateChildResponse> getChildrenByClassId(String classId) {
        return childRepository.findAllByClassId(classId).stream()
                .map(this::mapToResponse)
                .toList();
    }

    private CreateChildResponse mapToResponse(Child child) {
        return new CreateChildResponse(
                child.getId(),
                child.getFirstName(),
                child.getLastName(),
                child.getAvatarUrl(),
                child.getDateOfBirth()
        );
    }
}
