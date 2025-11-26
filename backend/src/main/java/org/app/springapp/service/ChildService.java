package org.app.springapp.service;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.child.ChildResponse;
import org.app.springapp.dto.child.CreateChildRequest;
import org.app.springapp.dto.child.CreateChildResponse;
import org.app.springapp.dto.child.UpdateChildRequest;
import org.app.springapp.exception.schoolclass.InvalidClassCodeException;
import org.app.springapp.exception.schoolclass.SchoolClassNotFoundException;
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
    private final FileStorageService fileStorageService;
    private final UserService userService;
    private final SchoolClassRepository schoolClassRepository;
    private final SchoolClassService schoolClassService;


    public Child getChild(String childId) {
        if (childId.isEmpty()) {
            throw new ChildNotFoundException("Child is is empty.");
        }
        return childRepository.findById(childId).orElseThrow(() -> new ChildNotFoundException("Child not found with id: " + childId));
    }

    @Transactional
    public CreateChildResponse createChild(String parentId, CreateChildRequest childRequest, MultipartFile avatar) {
        // Get parent
        User parent = userService.getUser(parentId);
        String avatarUrl = null;

        if (avatar != null && !avatar.isEmpty()) {
            String fileName = fileStorageService.saveFile(avatar);
            avatarUrl = "http://localhost:8080/uploads/" + fileName;
        }
        Child child = Child.builder().firstName(childRequest.firstName()).lastName(childRequest.lastName()).dateOfBirth(childRequest.birthDate()).avatarUrl(avatarUrl).parentId(parentId).build();
        Child savedChild = childRepository.save(child);

        // Add child to parent
        List<String> parentChildren = parent.getChildrenIds();

        if (parentChildren == null) {
            parentChildren = new ArrayList<>();
        }

        parentChildren.add(savedChild.getId());
        parent.setChildrenIds(parentChildren);
        userService.saveUser(parent);
        return new CreateChildResponse(savedChild.getId(), savedChild.getFirstName(), savedChild.getLastName(), savedChild.getAvatarUrl(), savedChild.getDateOfBirth());
    }

    @Transactional
    public CreateChildResponse updateChild(String childId, UpdateChildRequest request, MultipartFile avatar) {
        Child child = childRepository.findById(childId).orElseThrow(() -> new ChildNotFoundException("Child not found with id: " + childId));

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

        return new CreateChildResponse(savedChild.getId(), savedChild.getFirstName(), savedChild.getLastName(), savedChild.getAvatarUrl(), savedChild.getDateOfBirth());
    }

    @Transactional
    public void deleteChild(String childId) {
        Child child = childRepository.findById(childId).orElseThrow(() -> new RuntimeException("Child not found"));
        User parent = userService.getUser(child.getParentId());

        // Remove child from class
        String childSchoolClassId = child.getClassId();
        if (childSchoolClassId != null) {
            Optional<SchoolClass> schoolClass = schoolClassRepository.getSchoolClassByClassId(child.getClassId());

            if (schoolClass.isPresent()) {
                SchoolClass childClass = schoolClass.get();
                List<String> childrenIds = childClass.getChildrenIds();
                if (childrenIds != null) {
                    childrenIds.remove(childId);
                }

                childClass.setChildrenIds(childrenIds);
                schoolClassRepository.save(childClass);
            }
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
    public void cancelRequestJoinChildToClass(String childId, String classId) {
        SchoolClass schoolClass = schoolClassService.getSchoolClass(classId);
        Child child = getChild(childId);

        child.setRequestedJoinToClass(null);
        List<String>receivedRequestToJoin = schoolClass.getPendingRequestToClass();

        if(receivedRequestToJoin == null || !receivedRequestToJoin.contains(childId)){
            throw new ChildNotFoundException("List of received request to child doesn't contain child with id" + childId);
        }

        receivedRequestToJoin.remove(childId);
        schoolClass.setPendingRequestToClass(receivedRequestToJoin);
        schoolClassRepository.save(schoolClass);
    }

    @Transactional
    public void requestJoinChildToClass(String childId, String classCode) {
        if (classCode.isEmpty()) {
            throw new InvalidClassCodeException("Class code cannot be empty");
        }

        Optional<SchoolClass> schoolClass = schoolClassRepository.getSchoolClassByClassCode(classCode);

        if (schoolClass.isEmpty()) {
            throw new InvalidClassCodeException("Class code is not assigned to any class");
        }

        SchoolClass childClass = schoolClass.get();
        // Find child with this id
        Child child = childRepository.findById(childId).orElseThrow(() -> new ChildNotFoundException("Child with this if was not found"));

        if (childClass.getChildrenIds() != null && childClass.getChildrenIds().contains(childId)) {
            throw new InvalidClassCodeException("Child is already in this class");
        }

        List<String> pendingRequestToJoin = childClass.getPendingRequestToClass();

        if (pendingRequestToJoin == null) {
            pendingRequestToJoin = new ArrayList<>();
        }

        if (pendingRequestToJoin.contains(childId)) {
            return; // Child is already on the list
        }

        pendingRequestToJoin.add(child.getId());
        childClass.setPendingRequestToClass(pendingRequestToJoin);
        schoolClassRepository.save(childClass);

        child.setRequestedJoinToClass(childClass.getClassId());
        childRepository.save(child);
    }

    @Transactional
    public void removeChildFromClass(String childId) {
        Child child = childRepository.findById(childId).orElseThrow(() -> new ChildNotFoundException("Child with this if was not found"));

        Optional<SchoolClass> schoolClass = schoolClassRepository.getSchoolClassByClassId(child.getClassId());

        if (schoolClass.isEmpty()) {
            throw new SchoolClassNotFoundException("School class with this id was not found");
        }

        SchoolClass childClass = schoolClass.get();

        List<String> childrenIds = childClass.getChildrenIds();

        if (childrenIds != null) {
            childrenIds.remove(childId);
        }

        childClass.setChildrenIds(childrenIds);
        schoolClassRepository.save(childClass);
        child.setClassId(null);

        childRepository.save(child);
    }

    @Transactional
    public void setChildBlockStatus(String childId, boolean blocked) {
        Child child = childRepository.findById(childId)
                .orElseThrow(() -> new ChildNotFoundException("Child not found"));
        child.setBlocked(blocked);
        childRepository.save(child);
    }

    public List<ChildResponse> getAllChildrenByParentId(String parentId) {
        return childRepository.findAllByParentId(parentId).stream().map(this::mapToResponse).toList();
    }

    // Get all children in a class
    public List<ChildResponse> getChildrenByClassId(String classId) {
        return childRepository.findAllByClassId(classId).stream().map(this::mapToResponse).toList();
    }

    private ChildResponse mapToResponse(Child child) {
        return new ChildResponse(child.getId(), child.getFirstName(), child.getLastName(), child.getAvatarUrl(), child.getDateOfBirth());
    }
}
