package org.app.springapp.service;

import lombok.RequiredArgsConstructor;
import org.app.springapp.model.Transaction;
import org.app.springapp.repository.TransactionRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;

    public Transaction getTransaction(String transactionId){
       Optional<Transaction>transaction = transactionRepository.getTransactionsById(transactionId);
        return transaction.orElse(null);
    }

    public List<Transaction>getTransactionsByIds(List<String>transactionIds){
        return transactionRepository.findAllById(transactionIds);
    }




}
