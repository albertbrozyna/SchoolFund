package org.app.springapp.service;

import org.app.springapp.entity.*;
import java.util.*;

public interface TransactionService {
    List<Transaction> getAll();
    Transaction save(Transaction t);
}
