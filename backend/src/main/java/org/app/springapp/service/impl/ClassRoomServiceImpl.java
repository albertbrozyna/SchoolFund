package org.app.springapp.service.impl;

import org.app.springapp.entity.*;
import org.app.springapp.entity.Collection;
import org.app.springapp.exception.NotFoundException;
import org.app.springapp.repository.*;
import org.app.springapp.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ClassRoomServiceImpl implements ClassRoomService {
    private final ClassRoomRepository classRepo;
    private final CollectionRepository collectionRepo;
    private final PendingApprovalRepository approvalRepo;
    private final ChildRepository childRepo;
    private final ChildService childService;
    private final CollectionService collectionService;

    @Override
    public List<ClassRoom> getAll() {
        return classRepo.findAll();
    }

    @Override
    public ClassRoom save(ClassRoom c) {
        if (c.getId() == null) {
            c.setId(UUID.randomUUID().toString());
        }
        if (c.getCreatedAt() == null) {
            c.setCreatedAt(LocalDateTime.now());
        }
        return classRepo.save(c);
    }

    @Override
    public void delete(String id) {
        List<Child> childList = childRepo.findByClassIdAndApprovedIsTrue(id);
        for (Child child : childList){
            String childId = child.getId();
            childService.withdrawFromClass(childId);
        }

        List<Collection> collectionList = collectionRepo.findByClassId(id);
        for (Collection collection : collectionList){
            collectionService.delete(collection.getId());
        }

        classRepo.deleteById(id);
    }

    @Override
    public List<ClassRoom> getByTreasurer(String treasurerId) {
        return classRepo.findByTreasurerId(treasurerId);
    }

    @Override
    public List<PendingApproval> getPendingApprovalsForTreasurer(String treasurerId) {
        List<ClassRoom> my = classRepo.findByTreasurerId(treasurerId);
        List<String> ids = my.stream().map(ClassRoom::getId).toList();
        return approvalRepo.findByClassIdIn(ids);
    }

    @Override
    public ClassRoom getById(String id) {
        return classRepo.findById(id)
                .orElseThrow(() -> new NotFoundException("Class not found: " + id));
    }

    @Override
    public void approveChild(String approvalId) {
        PendingApproval approval = approvalRepo.findById(approvalId)
            .orElseThrow(() -> new NotFoundException("Approval not found: " + approvalId));

        ClassRoom classRoom = classRepo.findById(approval.getClassId())
                .orElseThrow(() -> new NotFoundException("Class not found"));

        if (Boolean.TRUE.equals(classRoom.getIsBlocked())) {
            throw new IllegalStateException("Cannot approve children. Class is blocked.");
        }

        Child child = childRepo.findById(approval.getChildId())
            .orElseThrow(() -> new NotFoundException("Child not found: " + approval.getChildId()));

        child.setApproved(true);
        childRepo.save(child);
        approvalRepo.deleteById(approvalId);
    }

    @Override
    public void rejectChild(String approvalId) {
        PendingApproval approval = approvalRepo.findById(approvalId)
            .orElseThrow(() -> new NotFoundException("Approval not found: " + approvalId));

        ClassRoom classRoom = classRepo.findById(approval.getClassId())
                .orElseThrow(() -> new NotFoundException("Class not found"));

        if (Boolean.TRUE.equals(classRoom.getIsBlocked())) {
            throw new IllegalStateException("Cannot reject children. Class is blocked.");
        }

        Child child = childRepo.findById(approval.getChildId())
            .orElseThrow(() -> new NotFoundException("Child not found: " + approval.getChildId()));

        child.setClassId(null);
        child.setApproved(null);
        childRepo.save(child);
        approvalRepo.deleteById(approvalId);
    }

    @Override
    public ClassRoom createClass(String name, String treasurerId) {

        ClassRoom c = new ClassRoom();
        c.setId(UUID.randomUUID().toString());
        c.setName(name);
        c.setTreasurerId(treasurerId);
        c.setCreatedAt(LocalDateTime.now());
        c.setIsBlocked(false);

        c.setCode(UUID.randomUUID().toString().substring(0, 6).toUpperCase());

        return classRepo.save(c);
    }
}
