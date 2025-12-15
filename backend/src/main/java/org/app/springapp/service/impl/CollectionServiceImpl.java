package org.app.springapp.service.impl;

import org.app.springapp.entity.*;
import org.app.springapp.repository.*;
import org.app.springapp.service.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.app.springapp.exception.NotFoundException;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CollectionServiceImpl implements CollectionService {
    private final CollectionRepository repo;
    private final TransactionRepository transactionRepository;
    private final WithdrawalRepository withdrawalRepository;
    private  final  ClassRoomRepository classRoomRepository;
    private final ParentRepository parentRepository;
    private final FileStorageService fileStorageService;

    @Override
    public List<Collection> getAll() {
        return repo.findAll();
    }

    @Override
    public Collection save(Collection c) {
        return repo.save(c);
    }

    @Override
    public void delete(String id) {
        repo.deleteById(id);
    }

    @Override
    public Collection block(String id, boolean block) {
        Collection c = repo.findById(id)
            .orElseThrow(() -> new NotFoundException("Collection not found: " + id));
        c.setIsBlocked(block);
        return repo.save(c);
    }

    @Override
    public List<Collection> getByClassIds(List<String> classIds) {
        return repo.findAll()
            .stream()
            .filter(c -> classIds.contains(c.getClassId()))
            .toList();
    }

    @Override
    public Collection create(Collection c) {
        if (c.getId() == null)
            c.setId(UUID.randomUUID().toString());

        c.setActive(true);
        c.setCreatedAt(LocalDateTime.now());
        c.setIban(generateFakeIban());

        return repo.save(c);
    }

    private String generateFakeIban() {
        String country = "PL";
        int checksum = (int)(Math.random() * 90 + 10);
        StringBuilder account = new StringBuilder();

        for (int i = 0; i < 26; i++) {
            account.append((int)(Math.random() * 10));
        }

        return country + checksum + account;
    }

    @Override
    public Collection update(String id, Collection patch) {
        Collection existing = repo.findById(id)
            .orElseThrow(() -> new NotFoundException("Collection not found"));

        if (patch.getName() != null) existing.setName(patch.getName());
        if (patch.getDescription() != null) existing.setDescription(patch.getDescription());
        if (patch.getClassId() != null) existing.setClassId(patch.getClassId());
        existing.setAmountPerChild(patch.getAmountPerChild());

        return repo.save(existing);
    }

    @Override
    public void close(String id) {
        Collection c = repo.findById(id)
                .orElseThrow(() -> new NotFoundException("Collection not found"));
        c.setActive(false);
        repo.save(c);
    }

    @Override
    public void updateImage(String id, String base64Image) {
        Collection c = repo.findById(id)
                .orElseThrow(() -> new NotFoundException("Collection not found"));

        if (base64Image != null) {
            if (c.getImage() != null) {
                fileStorageService.deleteFile(c.getImage());
            }

            String savedPath = fileStorageService.saveBase64CollectionImage(base64Image);
            c.setImage(savedPath);
        }

        repo.save(c);
    }

    @Override
    @Transactional
    public void deleteCollection(String id) {
        // 1. Pobierz kolekcję
        Collection collection = repo.findById(id)
                .orElseThrow(() -> new RuntimeException("Collection doesn't exist"));

        // 2. Pobierz historię finansową
        List<Transaction> transactionsForCollection = transactionRepository.findAllByCollectionId(id);
        List<Withdrawal> withdrawalsFromCollection = withdrawalRepository.findByCollectionId(id);

        // 3. Oblicz sumy
        double sumTransactions = transactionsForCollection.stream()
                .mapToDouble(Transaction::getAmount).sum();

        double sumWithdrawals = withdrawalsFromCollection.stream()
                .mapToDouble(Withdrawal::getAmount).sum();

        // Ile pieniędzy fizycznie zostało w "skarbonce"
        double currentBalance = sumTransactions - sumWithdrawals;

        // Ile pieniędzy wpłacili rodzice (do zwrotu)
        double amountToReturnToParents = transactionsForCollection.stream()
                .filter(t -> "child".equals(t.getDescription()))
                .mapToDouble(Transaction::getAmount).sum();

        // 4. Walidacja: Czy mamy z czego oddać?
        // Używamy małej delty (0.01) przy porównywaniu double, żeby uniknąć błędów precyzji
        if (currentBalance < amountToReturnToParents - 0.01) {
            throw new RuntimeException("Cannot close collection, spent money exceeds refundable amount.");
        }

        // 5. Zwróć pieniądze rodzicom
        for (Transaction transaction : transactionsForCollection) {
            if ("child".equals(transaction.getDescription())) {
                // Optymalizacja: W prawdziwym projekcie należałoby pobrać wszystkich rodziców jednym zapytaniem przed pętlą
                Parent parent = parentRepository.findById(transaction.getParentId())
                        .orElseThrow(() -> new RuntimeException("Parent doesn't exist for transaction: " + transaction.getId()));

                // Aktualizacja salda
                parent.setBalance(parent.getBalance() + transaction.getAmount());
                parentRepository.save(parent);

                // Zmniejszamy pulę dostępnych środków o to, co oddaliśmy
                currentBalance -= transaction.getAmount();
            }
        }

        // 6. Jeśli coś zostało (np. odsetki, nadpłaty nie od "child"), oddaj skarbnikowi
        if (currentBalance > 0.01) {
            ClassRoom classRoom = classRoomRepository.findById(collection.getClassId())
                    .orElseThrow(() -> new RuntimeException("Class doesn't exist"));

            Parent treasurer = parentRepository.findById(classRoom.getTreasurerId())
                    .orElseThrow(() -> new RuntimeException("Treasurer doesn't exist"));

            treasurer.setBalance(treasurer.getBalance() + currentBalance);
            parentRepository.save(treasurer);
        }

        // 7. Sprzątanie relacji (chyba że masz CascadeType.REMOVE w encjach)
        // Bez tego baza rzuci błąd przy usuwaniu Collection
        transactionRepository.deleteAll(transactionsForCollection);
        withdrawalRepository.deleteAll(withdrawalsFromCollection);

        repo.delete(collection);
    }


}
