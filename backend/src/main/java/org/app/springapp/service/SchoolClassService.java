package org.app.springapp.service;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.CreateSchoolClassRequest;
import org.app.springapp.dto.child.ChildResponse;
import org.app.springapp.exception.schoolclass.SchoolClassNotFoundException;
import org.app.springapp.exception.UserNotAuthorizedException;
import org.app.springapp.exception.child.ChildNotFoundException;
import org.app.springapp.model.Child;
import org.app.springapp.model.SchoolClass;
import org.app.springapp.model.User;
import org.app.springapp.repository.ChildRepository;
import org.app.springapp.repository.SchoolClassRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.util.*;

@Service
@RequiredArgsConstructor
public class SchoolClassService {

    private final SchoolClassRepository schoolClassRepository;
    private final ChildRepository childRepository;
    private final UserService userService;
    private final SecureRandom random = new SecureRandom();
    private final ChatService chatService;

    @Transactional
    public SchoolClass createClass(String creatorId, CreateSchoolClassRequest request) {
        User treasurer =userService.getUser(creatorId);
        List<String>userClasses = treasurer.getClasses();   // Classes where user is treasurer

        if (userClasses == null) userClasses = new ArrayList<>();

        String generatedCode = generateUniqueClassCode();

        SchoolClass schoolClass = SchoolClass.builder()
                .classId(UUID.randomUUID().toString())
                .name(request.name())
                .classCode(generatedCode)
                .treasurerId(creatorId)
                .childrenIds(new ArrayList<>())
                .classCollections(new ArrayList<>())
                .build();
        SchoolClass savedClass = schoolClassRepository.save(schoolClass);

        chatService.createOrUpdateClassChat(savedClass);

        userClasses.add(savedClass.getClassId());
        treasurer.setClasses(userClasses);
        userService.saveUser(treasurer);

        return savedClass;
    }

    @Transactional
    public void deleteClass(String classId) {
        SchoolClass schoolClass = schoolClassRepository.findById(classId)
                .orElseThrow(() -> new SchoolClassNotFoundException("Class not found"));

        // Delete class from all children
        List<Child> children = childRepository.findAllByClassId(classId);

        User treasurer = userService.getUser(schoolClass.getTreasurerId());
        if (treasurer.getClasses() != null) {
            treasurer.getClasses().remove(classId);
            userService.saveUser(treasurer);
        }

        if (children != null && !children.isEmpty()) {
            children.forEach(child -> child.setClassId(null));
            childRepository.saveAll(children);
        }
        chatService.deleteChatByClassId(classId);
        schoolClassRepository.delete(schoolClass);
    }

    @Transactional
    public SchoolClass regenerateClassCode(String classId) {
        SchoolClass schoolClass = schoolClassRepository.findById(classId)
                .orElseThrow(() -> new SchoolClassNotFoundException("Class not found"));

        String newCode = generateUniqueClassCode();
        schoolClass.setClassCode(newCode);

        return schoolClassRepository.save(schoolClass);
    }

    public List<ChildResponse> getClassChildren(String classId) {
        if (!schoolClassRepository.existsById(classId)) {
            throw new SchoolClassNotFoundException("Class not found");
        }

        return childRepository.findAllByClassId(classId).stream()
                .map(this::mapChildToResponse)
                .toList();
    }

    public SchoolClass getSchoolClass(String classId) {
        return schoolClassRepository.findById(classId)
                .orElseThrow(() -> new SchoolClassNotFoundException("Class not found"));
    }


    private String generateUniqueClassCode() {
        int leftLimit = 48; // '0'
        int rightLimit = 122; // 'z'
        int targetStringLength = 8; // Code length
        String generatedString;

        do {
            generatedString = random.ints(leftLimit, rightLimit + 1)
                    .filter(i -> (i <= 57 || i >= 65) && (i <= 90 || i >= 97))
                    .limit(targetStringLength)
                    .collect(StringBuilder::new, StringBuilder::appendCodePoint, StringBuilder::append)
                    .toString()
                    .toUpperCase();
        } while (schoolClassRepository.existsSchoolClassByClassCode(generatedString));

        return generatedString;
    }

    public List<SchoolClass>getUserSchoolClasses(String userId){
        // This verifies if user exist
        User user = userService.getUser(userId);
        List<String> childrenIds = user.getChildrenIds();
        if (childrenIds == null) childrenIds = Collections.emptyList();
        return schoolClassRepository.findDistinctByTreasurerIdOrChildrenIdsIn(userId, childrenIds);
    }

    // Accept request to join class
    @Transactional
    public void acceptRequestToJoinSchoolClass(String userId,String childId,String classId) {
        Child child = childRepository.findById(childId)
                .orElseThrow(() -> new ChildNotFoundException("Child with this if was not found"));

        SchoolClass schoolClass = getSchoolClass(classId);

        if (!schoolClass.getTreasurerId().equals(userId)) {
            throw new UserNotAuthorizedException("Access denied: Only the treasurer can accept requests to join the class.");
        }

        List<String> requestToJoin = schoolClass.getPendingRequestToClass();
        List<String> children = schoolClass.getChildrenIds();
        if (children == null) children = new ArrayList<>();

        if (!requestToJoin.contains(childId)) {
            throw new ChildNotFoundException("Child is not on the request list to join");
        }

        requestToJoin.remove(childId);
        if (!children.contains(childId)) {
            children.add(childId);
        }
        schoolClass.setChildrenIds(children);
        schoolClass.setPendingRequestToClass(requestToJoin);
        schoolClassRepository.save(schoolClass);

        child.setClassId(schoolClass.getClassId());
        childRepository.save(child);

        chatService.createOrUpdateClassChat(schoolClass);
    }

    // Accept request to join class
    @Transactional
    public void declineRequestToJoinSchoolClass(String userId,String childId,String classId) {
        Child child = childRepository.findById(childId)
                .orElseThrow(() -> new ChildNotFoundException("Child with this if was not found"));

        SchoolClass schoolClass = getSchoolClass(classId);

        if (!schoolClass.getTreasurerId().equals(userId)) {
            throw new UserNotAuthorizedException("Access denied: Only the treasurer can accept requests to join the class.");
        }

        List<String> requestToJoin = schoolClass.getPendingRequestToClass();
        if (requestToJoin == null || !requestToJoin.contains(childId)) {
            throw new ChildNotFoundException("Child is not on the request list to join");
        }
        requestToJoin.remove(childId);
        schoolClass.setPendingRequestToClass(requestToJoin);
        child.setRequestedJoinToClass(null);
        schoolClassRepository.save(schoolClass);
        childRepository.save(child);
    }

    private ChildResponse mapChildToResponse(Child child) {
        return new ChildResponse(
                child.getId(),
                child.getFirstName(),
                child.getLastName(),
                child.getAvatarUrl(),
                child.getDateOfBirth()
        );
    }
}