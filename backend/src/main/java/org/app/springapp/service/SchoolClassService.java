package org.app.springapp.service;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.CreateSchoolClassRequest;
import org.app.springapp.dto.child.ChildResponse;
import org.app.springapp.dto.child.CreateChildResponse;
import org.app.springapp.exception.SchoolClassNotFoundException;
import org.app.springapp.model.Child;
import org.app.springapp.model.SchoolClass;
import org.app.springapp.model.User;
import org.app.springapp.repository.ChildRepository;
import org.app.springapp.repository.SchoolClassRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class SchoolClassService {

    private final SchoolClassRepository schoolClassRepository;
    private final ChildRepository childRepository;
    private final UserService userService;

    @Transactional
    public SchoolClass createClass(String creatorId, CreateSchoolClassRequest request) {
        String generatedCode = generateUniqueClassCode();

        SchoolClass schoolClass = SchoolClass.builder()
                .classId(UUID.randomUUID().toString())
                .name(request.name())
                .classCode(generatedCode)
                .treasurerId(creatorId)
                .parentsIds(new ArrayList<>(List.of(creatorId)))
                .childrenIds(new ArrayList<>())
                .classCollections(new ArrayList<>())
                .build();

        return schoolClassRepository.save(schoolClass);
    }

    @Transactional
    public void deleteClass(String classId) {
        SchoolClass schoolClass = schoolClassRepository.findById(classId)
                .orElseThrow(() -> new SchoolClassNotFoundException("Class not found"));

        // Delete class from all children
        List<Child> children = childRepository.findAllByClassId(classId);

        if (children != null && !children.isEmpty()) {
            children.forEach(child -> child.setClassId(null));
            childRepository.saveAll(children);
        }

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
        Random random = new Random();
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
        userService.getUser(userId);
        return schoolClassRepository.findAllByParentsIds(userId);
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