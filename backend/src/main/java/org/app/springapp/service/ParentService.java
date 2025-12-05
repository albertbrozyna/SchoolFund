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
    Parent updateProfile(String email, ParentUpdateRequest req);
}
