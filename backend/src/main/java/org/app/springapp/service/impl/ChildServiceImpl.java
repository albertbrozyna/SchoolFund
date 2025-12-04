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

        if (patch.getName() != null) existing.setName(patch.getName());
        if (patch.getAvatar() != null) existing.setAvatar(patch.getAvatar());
        if (patch.getDateOfBirth() != null) existing.setDateOfBirth(patch.getDateOfBirth());
        if (patch.getClassId() != null) existing.setClassId(patch.getClassId());
        if (patch.getApproved() != null) existing.setApproved(patch.getApproved());

        return childRepo.save(existing);
    }

    @Override
    public void delete(String id) {
        childRepo.deleteById(id);
        approvalRepo.deleteByChildId(id);
    }

    @Override
    public void joinClass(String childId, String classCode) {
        Child child = childRepo.findById(childId)
            .orElseThrow(() -> new NotFoundException("Child not found: " + childId));

        ClassRoom clazz = classRepo.findAll().stream()
            .filter(c -> c.getCode().equalsIgnoreCase(classCode))
            .findFirst()
            .orElseThrow(() -> new BadRequestException("Invalid class code"));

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
        child.setClassId(null);
        child.setApproved(false);
        childRepo.save(child);
        approvalRepo.deleteByChildId(childId);
    }

    @Override
    public void cancelJoinRequest(String childId) {
        Child child = childRepo.findById(childId)
            .orElseThrow(() -> new NotFoundException("Child not found: " + childId));
        child.setClassId(null);
        childRepo.save(child);
        approvalRepo.deleteByChildId(childId);
    }

    @Override
    public void kickFromClass(String childId) {
        Child child = childRepo.findById(childId)
            .orElseThrow(() -> new NotFoundException("Child not found: " + childId));
        child.setClassId(null);
        child.setApproved(null);
        childRepo.save(child);
        approvalRepo.deleteByChildId(childId);
    }
}
