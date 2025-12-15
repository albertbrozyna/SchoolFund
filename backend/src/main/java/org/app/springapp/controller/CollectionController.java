package org.app.springapp.controller;

import org.app.springapp.entity.Collection;
import org.app.springapp.service.CollectionService;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;

import java.util.List;

@RestController
@RequestMapping("/api/collections")
@RequiredArgsConstructor
public class CollectionController {
    private final CollectionService collectionService;

    @GetMapping
    public List<Collection> getCollections(
            @RequestParam List<String> classIds) {

        return collectionService.getByClassIds(classIds);
    }

    @PostMapping
    public Collection create(@RequestBody Collection c) {
        return collectionService.create(c);
    }

    @PutMapping("/{id}")
    public Collection update(@PathVariable String id, @RequestBody Collection patch) {
        return collectionService.update(id, patch);
    }

    @PostMapping("/{id}/close")
    public void close(@PathVariable String id) {
        collectionService.close(id);
    }

    @PostMapping("/{id}/image")
    public void uploadImage(@PathVariable String id, @RequestBody String base64) {
        collectionService.updateImage(id, base64);
    }

    @DeleteMapping("/{id}")
    public void deleteCollection(@PathVariable String id) {
        collectionService.deleteCollection(id);
    }
}
