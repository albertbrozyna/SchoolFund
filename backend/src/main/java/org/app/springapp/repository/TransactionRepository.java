package org.app.springapp.repository;

import org.app.springapp.model.Transaction;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface TransactionRepository extends MongoRepository<Transaction, String> {

    Optional<Transaction> getTransactionsById(String transactionId);
}
