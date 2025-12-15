package org.app.springapp.repository;

import org.app.springapp.entity.CollectionAttachment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CollectionAttachmentRepository extends JpaRepository<CollectionAttachment, String> {
    List<CollectionAttachment> findByCollectionIdOrderByCreatedAtDesc(String collectionId);
}
