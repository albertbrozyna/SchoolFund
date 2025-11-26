package org.app.springapp.service;

import lombok.RequiredArgsConstructor;
import org.app.springapp.common.enums.TransactionType;
import org.app.springapp.exception.bankaccount.InsufficientFundsException;
import org.app.springapp.model.BankAccount;
import org.app.springapp.model.Transaction;
import org.app.springapp.repository.BankAccountRepository;
import org.app.springapp.repository.TransactionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;

@Service
@RequiredArgsConstructor
public class BankAccountService {

    private final BankAccountRepository bankAccountRepository;
    private final TransactionRepository transactionRepository;

    public BigDecimal getBalance(String userId) {
        BankAccount account = getOrCreateAccount(userId);
        return account.getAmount();
    }

    @Transactional
    public void depositToAccount(String userId, BigDecimal amount) {
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Amount must be positive");
        }
        BankAccount account = getOrCreateAccount(userId);
        account.setAmount(account.getAmount().add(amount));

        saveTransaction(userId, amount, TransactionType.DEPOSIT, "Top-up account", account);
    }

    @Transactional
    public void withdrawFromAccount(String userId, BigDecimal amount) {
        if (amount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Amount must be positive");
        }
        BankAccount account = getOrCreateAccount(userId);
        if (account.getAmount().compareTo(amount) < 0) {
            throw new InsufficientFundsException("Insufficient funds");
        }
        account.setAmount(account.getAmount().subtract(amount));

        saveTransaction(userId, amount.negate(), TransactionType.WITHDRAWAL, "Withdrawal from account", account);
    }

    private BankAccount getOrCreateAccount(String userId) {
        return bankAccountRepository.findByOwnerId(userId)
                .orElseGet(() -> {
                    BankAccount newAccount = BankAccount.builder()
                            .ownerId(userId)
                            .amount(BigDecimal.ZERO)
                            .transactionsIds(new ArrayList<>())
                            .build();
                    return bankAccountRepository.save(newAccount);
                });
    }

    private void saveTransaction(String userId, BigDecimal amount, TransactionType type, String desc, BankAccount account) {
        Transaction transaction = Transaction.builder()
                .userId(userId)
                .type(type)
                .amount(amount)
                .description(desc)
                .createdAt(LocalDateTime.now())
                .build();
        transactionRepository.save(transaction);

        if (account.getTransactionsIds() == null) account.setTransactionsIds(new ArrayList<>());
        account.getTransactionsIds().add(transaction.getId());
        bankAccountRepository.save(account);
    }
}