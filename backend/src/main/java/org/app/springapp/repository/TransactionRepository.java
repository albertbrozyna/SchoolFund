package org.app.springapp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.app.springapp.entity.*;

public interface TransactionRepository extends JpaRepository<Transaction, String> {}
