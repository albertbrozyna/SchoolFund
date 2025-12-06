package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;
import org.app.springapp.entity.Child;
import org.app.springapp.exception.BadRequestException;
import org.app.springapp.service.ChildService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/children")
@RequiredArgsConstructor
public class ChildrenController {
    private final ChildService childService;

    // GET /api/children?parentId=...
    @GetMapping
    public List<Child> getChildren(@RequestParam(required = false) String parentId,
                                   @RequestParam(required = false) String classId) {
        if (parentId != null) return childService.getByParent(parentId);
        if (classId != null) return childService.getByClass(classId);
        throw new BadRequestException("parentId or classId required");
    }

    // POST /api/children
    @PostMapping
    public Child createChild(@RequestBody Child child) {
        return childService.create(child);
    }

    // PUT /api/children/{id}
    @PutMapping("/{id}")
    public Child updateChild(@PathVariable String id, @RequestBody Child patch) {
        return childService.update(id, patch);
    }

    // DELETE /api/children/{id}
    @DeleteMapping("/{id}")
    public void deleteChild(@PathVariable String id) {
        childService.delete(id);
    }

    // POST /api/children/{id}/join-class
    @PostMapping("/{id}/join-class")
    public void joinClass(@PathVariable String id, @RequestParam String classCode) {
        childService.joinClass(id, classCode);
    }

    // POST /api/children/{id}/withdraw
    @PostMapping("/{id}/withdraw")
    public void withdrawFromClass(@PathVariable String id) {
        childService.withdrawFromClass(id);
    }

    // POST /api/children/{id}/cancel-join
    @PostMapping("/{id}/cancel-join")
    public void cancelJoin(@PathVariable String id) {
        childService.cancelJoinRequest(id);
    }

    // POST /api/children/{id}/kick (for treasurer)
    @PostMapping("/{id}/kick")
    public void kickFromClass(@PathVariable String id) {
        childService.kickFromClass(id);
    }

    @GetMapping("/{id}")
    public Child getChild(@PathVariable String id) {
        return childService.getById(id);
    }
}
