package org.app.springapp.repository;

import org.app.springapp.model.Chat;
import org.app.springapp.model.ClassCollection;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface ChatRepository extends MongoRepository<Chat,String> {

    List<Chat> findByParticipantsContains(String userId);

    Optional<Chat> findByRelatedClassId(String classId);
}
