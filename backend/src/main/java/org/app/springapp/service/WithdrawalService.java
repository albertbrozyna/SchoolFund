package org.app.springapp.service;

import org.app.springapp.entity.Withdrawal;
import java.util.List;

public interface WithdrawalService {
    Withdrawal addWithdrawal(Withdrawal w);
    List<Withdrawal> getWithdrawalsForCollection(String collectionId);
}