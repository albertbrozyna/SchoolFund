package org.app.springapp.controller;

import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.CreateSchoolClassRequest;
import org.app.springapp.dto.child.ChildResponse;
import org.app.springapp.dto.schoolClass.AcceptClassRequest;
import org.app.springapp.model.SchoolClass;
import org.app.springapp.service.SchoolClassService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RequestMapping("/api/v1/classes")
@RequiredArgsConstructor
@RestController
public class SchoolClassController {
    private final SchoolClassService schoolClassService;

    @PostMapping("/founder/{founderId}")
    public ResponseEntity<SchoolClass> createClass(
            @PathVariable String founderId,
            @RequestBody @Valid CreateSchoolClassRequest request
    ) {
        SchoolClass createdClass = schoolClassService.createClass(founderId, request);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdClass);
    }

    @DeleteMapping("/{classId}")
    public ResponseEntity<Void> deleteClass(@PathVariable String classId) {
        schoolClassService.deleteClass(classId);
        return ResponseEntity.noContent().build();
    }


    @PatchMapping("/{classId}/code")
    public ResponseEntity<SchoolClass> regenerateCode(@PathVariable String classId) {
        SchoolClass updatedClass = schoolClassService.regenerateClassCode(classId);
        return ResponseEntity.ok(updatedClass);
    }

    @GetMapping("/{classId}/children")
    public ResponseEntity<List<ChildResponse>> getClassChildren(@PathVariable String classId) {
        return ResponseEntity.ok(schoolClassService.getClassChildren(classId));
    }

    @GetMapping("/{classId}")
    public ResponseEntity<SchoolClass> getSchoolClass(@PathVariable String classId) {
        return ResponseEntity.ok(schoolClassService.getSchoolClass(classId));
    }

    @PatchMapping("/{classId}/requests/accept")
    public ResponseEntity<Void> acceptChildRequest(
            @PathVariable String classId,
            @RequestBody @Valid AcceptClassRequest request
    ) {
        schoolClassService.acceptRequestToJoinSchoolClass(
                request.userId(),
                request.childId(),
                classId
        );

        return ResponseEntity.ok().build();
    }

    @PatchMapping("/{classId}/requests/decline")
    public ResponseEntity<Void> declineChildRequest(
            @PathVariable String classId,
            @RequestBody @Valid AcceptClassRequest request
    ) {
        schoolClassService.declineRequestToJoinSchoolClass(
                request.userId(),
                request.childId(),
                classId
        );

        return ResponseEntity.ok().build();
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<SchoolClass>> getUserClasses(@PathVariable String userId) {
        return ResponseEntity.ok(schoolClassService.getUserSchoolClasses(userId));
    }
}

