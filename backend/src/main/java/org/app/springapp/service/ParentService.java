package org.app.springapp.service;

import org.app.springapp.dto.ParentUpdateRequest;
import org.app.springapp.entity.*;
import java.util.*;

public interface ParentService {
    List<Parent> getAll();
    Parent getById(String id);
    Parent getByEmail(String email);
    Parent save(Parent parent);
    void delete(String id);
    Parent blockParent(String id, boolean block);
    Parent deposit(String parentId, double amount);
    Parent withdraw(String parentId, double amount);
    Parent updateProfile(String email, ParentUpdateRequest req);
}
