package org.app.springapp.service;

import org.app.springapp.entity.*;
import java.util.List;

public interface CollectionService {
    List<Collection> getAll();
    Collection save(Collection c);
    void delete(String id);
    Collection block(String id, boolean block);
    List<Collection> getByClassIds(List<String> classIds);
    Collection create(Collection c);
    Collection update(String id, Collection patch);
    void close(String id);
    void updateImage(String id, String base64Image);
    void deleteCollection(String id);
}
