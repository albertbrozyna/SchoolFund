package org.app.springapp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.app.springapp.entity.*;
import java.util.List;

public interface PendingApprovalRepository extends JpaRepository<PendingApproval, String> {
    List<PendingApproval> findByClassIdIn(List<String> classIds);
    List<PendingApproval> findByClassId(String classId);
    void deleteByChildId(String childId);
}
