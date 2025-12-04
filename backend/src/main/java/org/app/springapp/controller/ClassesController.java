package org.app.springapp.controller;

import org.app.springapp.entity.Child;
import org.app.springapp.entity.ClassRoom;
import org.app.springapp.entity.PendingApproval;
import org.app.springapp.repository.PendingApprovalRepository;
import org.app.springapp.service.ChildService;
import org.app.springapp.service.ClassRoomService;
import org.springframework.web.bind.annotation.*;
import lombok.RequiredArgsConstructor;
import java.util.List;

@RestController
@RequestMapping("/api/classes")
@RequiredArgsConstructor
public class ClassesController {

    private final ClassRoomService classRoomService;
    private final ChildService childService;
    private final PendingApprovalRepository approvalRepo;

    // GET /api/classes?treasurerId=...
    @GetMapping
    public List<ClassRoom> getClasses(@RequestParam(required = false) String treasurerId,
                                      @RequestParam(required = false, defaultValue = "false") boolean onlyActive) {
        if (treasurerId != null) {
            return classRoomService.getByTreasurer(treasurerId);
        }
        if (onlyActive) {
            return classRoomService.getAll().stream()
                .filter(c -> Boolean.FALSE.equals(c.getIsBlocked()))
                .toList();
        }
        return classRoomService.getAll();
    }

    // POST /api/classes
    @PostMapping
    public ClassRoom create(@RequestBody ClassRoom c) {
        return classRoomService.save(c);
    }

    // DELETE /api/classes/{id}
    @DeleteMapping("/{id}")
    public void delete(@PathVariable String id) {
        classRoomService.delete(id);
    }

    // GET /api/classes/{classId}/students
    @GetMapping("/{classId}/students")
    public List<Child> getStudents(@PathVariable String classId) {
        return childService.getByClass(classId);
    }

    // GET /api/classes/{treasurerId}/approvals
    @GetMapping("/treasurer/{treasurerId}/approvals")
    public List<PendingApproval> getApprovals(@PathVariable String treasurerId) {
        return classRoomService.getPendingApprovalsForTreasurer(treasurerId);
    }

    // POST /api/classes/approvals/{id}/approve
    @PostMapping("/approvals/{id}/approve")
    public void approve(@PathVariable String id) {
        classRoomService.approveChild(id);
    }

    // POST /api/classes/approvals/{id}/reject
    @PostMapping("/approvals/{id}/reject")
    public void reject(@PathVariable String id) {
        classRoomService.rejectChild(id);
    }
}
