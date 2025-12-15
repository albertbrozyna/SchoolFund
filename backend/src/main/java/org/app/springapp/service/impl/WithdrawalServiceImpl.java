package org.app.springapp.service.impl;

import lombok.RequiredArgsConstructor;
import org.app.springapp.entity.Withdrawal;
import org.app.springapp.repository.WithdrawalRepository;
import org.app.springapp.service.ParentService;
import org.app.springapp.service.WithdrawalService;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class WithdrawalServiceImpl implements WithdrawalService {

    private final WithdrawalRepository repo;
    private  final ParentService service;

    @Override
    public Withdrawal addWithdrawal(Withdrawal w) {
        if (w.getId() == null)
            w.setId(UUID.randomUUID().toString());

        service.deposit(w.getMadeByParentId(),w.getAmount());

        w.setCreatedAt(LocalDateTime.now());
        return repo.save(w);
    }

    @Override
    public List<Withdrawal> getWithdrawalsForCollection(String collectionId) {
        return repo.findByCollectionId(collectionId);
    }
}