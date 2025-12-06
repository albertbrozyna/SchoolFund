package org.app.springapp.service;

import org.app.springapp.entity.*;
import java.util.*;

public interface ClassRoomService {
    List<ClassRoom> getAll();
    ClassRoom save(ClassRoom c);
    void delete(String id);
    ClassRoom createClass(String name, String treasurerId);
    List<ClassRoom> getByTreasurer(String treasurerId);
    List<PendingApproval> getPendingApprovalsForTreasurer(String treasurerId);
    void approveChild(String approvalId);
    void rejectChild(String approvalId);
    public ClassRoom getById(String id);
}
