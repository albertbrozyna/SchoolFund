package org.app.springapp.service;

import org.app.springapp.entity.*;
import java.util.*;

public interface ChildService {
    List<Child> getByParent(String parentId);
    List<Child> getByClass(String classId);
    Child create(Child child);
    Child update(String id, Child patch);
    void delete(String id);

    void joinClass(String childId, String classCode);
    void withdrawFromClass(String childId);
    void cancelJoinRequest(String childId);
    void kickFromClass(String childId);
    public Child getById(String id);
}
