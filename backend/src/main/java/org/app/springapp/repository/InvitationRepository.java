package org.app.springapp.repository;

import org.app.springapp.model.Invitation;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface InvitationRepository extends MongoRepository<Invitation,String> {


}
