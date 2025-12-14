package org.app.springapp.service.impl;

import org.app.springapp.entity.*;
import org.app.springapp.exception.BadRequestException;
import org.app.springapp.exception.NotFoundException;
import org.app.springapp.repository.*;
import org.app.springapp.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ChildServiceImpl implements ChildService {
    private final ChildRepository childRepo;
    private final ClassRoomRepository classRepo;
    private final PendingApprovalRepository approvalRepo;
    private final FileStorageService fileStorageService;

    @Override
    public List<Child> getByParent(String parentId) {
        return childRepo.findByParentId(parentId);
    }

    @Override
    public List<Child> getByClass(String classId) {
        return childRepo.findByClassIdAndApprovedIsTrue(classId);
    }

    @Override
    public Child create(Child child) {
        if (child.getAvatar() != null && child.getAvatar().startsWith("data:image")) {
            String url = fileStorageService.saveBase64Image(child.getAvatar());
            child.setAvatar(url);
        }

        if (child.getId() == null) {
            child.setId(UUID.randomUUID().toString());
        }

        child.setCreatedAt(LocalDateTime.now());
        return childRepo.save(child);
    }

    @Override
    public Child update(String id, Child patch) {
        Child existing = childRepo.findById(id)
                .orElseThrow(() -> new NotFoundException("Child not found: " + id));

        if (patch.getClassId() != null && !Objects.equals(patch.getClassId(), existing.getClassId())) {

            ClassRoom clazz = classRepo.findById(existing.getClassId())
                    .orElseThrow(() -> new NotFoundException("Class not found"));

            if (Boolean.TRUE.equals(clazz.getIsBlocked())) {
                throw new IllegalStateException("Cannot modify class membership. Class is blocked.");
            }
        }

        if (patch.getName() != null) existing.setName(patch.getName());

        if (patch.getAvatar() != null) {
            if (patch.getAvatar().startsWith("data:image")) {
                if (existing.getAvatar() != null && existing.getAvatar().startsWith("/uploads/avatars/")) {
                    fileStorageService.deleteFile(existing.getAvatar());
                }

                String newUrl = fileStorageService.saveBase64Image(patch.getAvatar());
                existing.setAvatar(newUrl);

            } else {
                existing.setAvatar(patch.getAvatar());
            }
        }

        if (patch.getDateOfBirth() != null) existing.setDateOfBirth(patch.getDateOfBirth());
        if (patch.getClassId() != null) existing.setClassId(patch.getClassId());
        if (patch.getApproved() != null) existing.setApproved(patch.getApproved());

        return childRepo.save(existing);
    }

    @Override
    public void delete(String id) {
        Child child = childRepo.findById(id).orElse(null);

        if (child != null && child.getClassId() != null) {
            ClassRoom clazz = classRepo.findById(child.getClassId())
                    .orElseThrow(() -> new NotFoundException("Class not found"));

            if (Boolean.TRUE.equals(clazz.getIsBlocked())) {
                throw new IllegalStateException("Cannot delete child. Class is blocked.");
            }
        }

        if (child != null && child.getAvatar() != null && child.getAvatar().startsWith("/uploads/avatars/")) {
            fileStorageService.deleteFile(child.getAvatar());
        }

        approvalRepo.deleteByChildId(id);
        childRepo.deleteById(id);
    }

    @Override
    public void joinClass(String childId, String classCode) {
        Child child = childRepo.findById(childId)
            .orElseThrow(() -> new NotFoundException("Child not found: " + childId));

        ClassRoom clazz = classRepo.findAll().stream()
            .filter(c -> c.getCode().equalsIgnoreCase(classCode))
            .findFirst()
            .orElseThrow(() -> new BadRequestException("Invalid class code"));

        if (Boolean.TRUE.equals(clazz.getIsBlocked())) {
            throw new IllegalStateException("This class is blocked and cannot accept new members.");
        }

        if (clazz.getId().equals(child.getClassId())) {
            throw new BadRequestException("Child already in this class");
        }

        child.setClassId(clazz.getId());
        child.setApproved(false);
        childRepo.save(child);

        PendingApproval approval = new PendingApproval(
            UUID.randomUUID().toString(),
            child.getId(),
            clazz.getId(),
            LocalDateTime.now()
        );
        approvalRepo.save(approval);
    }

    @Override
    public void withdrawFromClass(String childId) {
        Child child = childRepo.findById(childId)
                .orElseThrow(() -> new NotFoundException("Child not found: " + childId));

        if (child.getClassId() != null) {
            ClassRoom clazz = classRepo.findById(child.getClassId())
                    .orElseThrow(() -> new NotFoundException("Class not found"));

            if (Boolean.TRUE.equals(clazz.getIsBlocked())) {
                throw new IllegalStateException("Cannot leave class. Class is blocked.");
            }
        }

        child.setClassId(null);
        child.setApproved(false);
        childRepo.save(child);
        approvalRepo.deleteByChildId(childId);
    }

    @Override
    public void cancelJoinRequest(String childId) {
        Child child = childRepo.findById(childId)
                .orElseThrow(() -> new NotFoundException("Child not found: " + childId));

        if (child.getClassId() != null) {
            ClassRoom clazz = classRepo.findById(child.getClassId())
                    .orElseThrow(() -> new NotFoundException("Class not found"));

            if (Boolean.TRUE.equals(clazz.getIsBlocked())) {
                throw new IllegalStateException("Cannot cancel join request. Class is blocked.");
            }
        }

        child.setClassId(null);
        approvalRepo.deleteByChildId(childId);
        childRepo.save(child);
    }

    @Override
    public void kickFromClass(String childId) {
        Child child = childRepo.findById(childId)
            .orElseThrow(() -> new NotFoundException("Child not found: " + childId));

        ClassRoom classRoom = classRepo.findById(child.getClassId())
                .orElseThrow(() -> new NotFoundException("Class not found"));

        if (Boolean.TRUE.equals(classRoom.getIsBlocked())) {
            throw new IllegalStateException("Cannot remove members. Class is blocked.");
        }

        child.setClassId(null);
        child.setApproved(null);
        childRepo.save(child);
        approvalRepo.deleteByChildId(childId);
    }

    @Override
    public Child getById(String id) {
        return childRepo.findById(id)
            .orElseThrow(() -> new NotFoundException("Child not found: " + id));
    }
}
