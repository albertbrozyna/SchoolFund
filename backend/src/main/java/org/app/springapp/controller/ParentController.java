package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.ParentUpdateRequest;
import org.app.springapp.entity.Parent;
import org.app.springapp.service.ParentService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/parent")
@RequiredArgsConstructor
public class ParentController {
    private final ParentService parentService;

    @GetMapping("/{id}")
    public Parent getParentById(@PathVariable String id) {
        return parentService.getById(id);
    }

    @PutMapping("/me")
    public ResponseEntity<Parent> updateProfile(
            Authentication authentication,
            @RequestBody ParentUpdateRequest req
    ) {
        String email = authentication.getName();
        Parent updated = parentService.updateProfile(email, req);
        return ResponseEntity.ok(updated);
    }
}
