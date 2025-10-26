package org.app.springapp.repository;

import org.app.springapp.model.ClientReport;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ClientReportRepository extends MongoRepository<ClientReport, String> {

    @Override
    List<ClientReport> findAll();

    List<ClientReport> findAllByClientId(String clientId);
}
