package org.app.springapp.service.impl;

import org.app.springapp.entity.*;
import org.app.springapp.repository.*;
import org.app.springapp.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.app.springapp.exception.NotFoundException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CollectionServiceImpl implements CollectionService {
    private final CollectionRepository repo;
    private final FileStorageService fileStorageService;

    @Override
    public List<Collection> getAll() {
        return repo.findAll();
    }

    @Override
    public Collection save(Collection c) {
        return repo.save(c);
    }

    @Override
    public void delete(String id) {
        repo.deleteById(id);
    }

    @Override
    public Collection block(String id, boolean block) {
        Collection c = repo.findById(id)
            .orElseThrow(() -> new NotFoundException("Collection not found: " + id));
        c.setIsBlocked(block);
        return repo.save(c);
    }

    @Override
    public List<Collection> getByClassIds(List<String> classIds) {
        return repo.findAll()
            .stream()
            .filter(c -> classIds.contains(c.getClassId()))
            .toList();
    }

    @Override
    public Collection create(Collection c) {
        if (c.getId() == null)
            c.setId(UUID.randomUUID().toString());

        c.setActive(true);
        c.setCreatedAt(LocalDateTime.now());
        c.setIban(generateFakeIban());

        return repo.save(c);
    }

    private String generateFakeIban() {
        String country = "PL";
        int checksum = (int)(Math.random() * 90 + 10);
        StringBuilder account = new StringBuilder();

        for (int i = 0; i < 26; i++) {
            account.append((int)(Math.random() * 10));
        }

        return country + checksum + account;
    }

    @Override
    public Collection update(String id, Collection patch) {
        Collection existing = repo.findById(id)
            .orElseThrow(() -> new NotFoundException("Collection not found"));

        if (patch.getName() != null) existing.setName(patch.getName());
        if (patch.getDescription() != null) existing.setDescription(patch.getDescription());
        if (patch.getClassId() != null) existing.setClassId(patch.getClassId());
        existing.setAmountPerChild(patch.getAmountPerChild());

        return repo.save(existing);
    }

    @Override
    public void close(String id) {
        Collection c = repo.findById(id)
                .orElseThrow(() -> new NotFoundException("Collection not found"));
        c.setActive(false);
        repo.save(c);
    }

    @Override
    public void updateImage(String id, String base64Image) {
        Collection c = repo.findById(id)
                .orElseThrow(() -> new NotFoundException("Collection not found"));

        if (base64Image != null) {
            if (c.getImage() != null) {
                fileStorageService.deleteFile(c.getImage());
            }

            String savedPath = fileStorageService.saveBase64CollectionImage(base64Image);
            c.setImage(savedPath);
        }

        repo.save(c);
    }
}
