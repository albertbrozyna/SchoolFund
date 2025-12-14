package org.app.springapp.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.app.springapp.entity.*;
import java.util.List;

public interface WithdrawalRepository extends JpaRepository<Withdrawal, String> {
    List<Withdrawal> findByCollectionId(String collectionId);
}
