package org.app.springapp.repository;

import org.app.springapp.model.BankAccount;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface BankAccountRepository extends MongoRepository<BankAccount,String> {


}
