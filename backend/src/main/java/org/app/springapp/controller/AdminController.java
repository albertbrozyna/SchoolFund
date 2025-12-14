package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;
import org.app.springapp.entity.Collection;
import org.app.springapp.entity.ClassRoom;
import org.app.springapp.entity.Parent;
import org.app.springapp.service.CollectionService;
import org.app.springapp.service.ClassRoomService;
import org.app.springapp.service.ParentService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {
    private final ParentService parentService;
    private final ClassRoomService classRoomService;
    private final CollectionService collectionService;

    // PARENTS

    @GetMapping("/parents")
    public List<Parent> getParents() {
        return parentService.getAll();
    }

    @PatchMapping("/parents/{id}/block")
    public Parent blockParent(@PathVariable String id, @RequestParam boolean block) {
        return parentService.blockParent(id, block);
    }

    @DeleteMapping("/parents/{id}")
    public void deleteParent(@PathVariable String id) {
        parentService.delete(id);
    }

    // CLASSES

    @GetMapping("/classes")
    public List<ClassRoom> getClasses() {
        return classRoomService.getAll();
    }

    @PatchMapping("/classes/{id}/block")
    public ClassRoom blockClass(@PathVariable String id, @RequestParam boolean block) {
        ClassRoom c = classRoomService.getAll().stream()
            .filter(cl -> cl.getId().equals(id))
            .findFirst()
            .orElseThrow();
        c.setIsBlocked(block);
        return classRoomService.save(c);
    }

    @DeleteMapping("/classes/{id}")
    public void deleteClass(@PathVariable String id) {
        ClassRoom c = classRoomService.getById(id);

        if (Boolean.TRUE.equals(c.getIsBlocked())) {
            throw new IllegalStateException("Cannot delete blocked class.");
        }

        classRoomService.delete(id);
    }

    // COLLECTIONS

    @GetMapping("/collections")
    public List<Collection> getCollections() {
        return collectionService.getAll();
    }

    @PatchMapping("/collections/{id}/block")
    public Collection blockCollection(@PathVariable String id, @RequestParam boolean block) {
        return collectionService.block(id, block);
    }

    @DeleteMapping("/collections/{id}")
    public void deleteCollection(@PathVariable String id) {
        collectionService.delete(id);
    }
}
