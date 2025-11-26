package org.app.springapp.service;

import lombok.RequiredArgsConstructor;
import org.app.springapp.common.enums.CollectionStatus;
import org.app.springapp.common.enums.TransactionType;
import org.app.springapp.dto.child.ChildPaymentStatusResponse;
import org.app.springapp.dto.collections.CreateCollectionRequest;
import org.app.springapp.dto.collections.UpdateCollectionRequest;
import org.app.springapp.exception.UserNotAuthorizedException;
import org.app.springapp.exception.bankaccount.BankAccountNotFoundException;
import org.app.springapp.exception.bankaccount.InsufficientFundsException;
import org.app.springapp.exception.bankaccount.PdfCreateException;
import org.app.springapp.exception.collection.CollectionNotActiveException;
import org.app.springapp.exception.collection.CollectionNotFoundException;
import org.app.springapp.exception.schoolclass.SchoolClassNotFoundException;
import org.app.springapp.exception.user.UserNotFoundException;
import org.app.springapp.model.*;
import org.app.springapp.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;
import java.util.List;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.Stream;

import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;



@Service
@RequiredArgsConstructor
public class ClassCollectionService {

    private final ClassCollectionRepository collectionRepository;
    private final SchoolClassRepository schoolClassRepository;
    private final BankAccountRepository bankAccountRepository;
    private final TransactionRepository transactionRepository;
    private final FileStorageService fileStorageService;
    private final ChildRepository childRepository;
    private final UserRepository userRepository;

    @Transactional
    public ClassCollection createCollection(String userId, CreateCollectionRequest request, MultipartFile logo) {
        SchoolClass schoolClass = schoolClassRepository.getSchoolClassByClassId(request.classId())
                .orElseThrow(() -> new SchoolClassNotFoundException("School class not found"));

        if (!schoolClass.getTreasurerId().equals(userId)) {
            throw new UserNotAuthorizedException("Only treasurer can create collections");
        }

        String logoUrl = null;
        if (logo != null && !logo.isEmpty()) {
            String fileName = fileStorageService.saveFile(logo);
            logoUrl = "http://localhost:8080/uploads/" + fileName;
        }

        int childrenCount = schoolClass.getChildrenIds() != null ? schoolClass.getChildrenIds().size() : 0;
        BigDecimal targetAmount = request.amountPerChild().multiply(BigDecimal.valueOf(childrenCount));

        ClassCollection collection = ClassCollection.builder()
                .name(request.name())
                .description(request.description())
                .targetAmount(targetAmount)
                .currentAmount(BigDecimal.ZERO)
                .startDate(LocalDateTime.now())
                .endDate(request.endDate().atStartOfDay())
                .createdByUserId(userId)
                .logoUrl(logoUrl)
                .status(CollectionStatus.ACTIVE)
                .classId(request.classId())
                .files(new ArrayList<>())
                .payments(new java.util.HashMap<>())
                .build();

        return collectionRepository.save(collection);
    }

    @Transactional
    public void setCollectionBlockStatus(String collectionId, boolean blocked) {
        ClassCollection collection = getCollection(collectionId);
        if (blocked) {
            collection.setStatus(CollectionStatus.BLOCKED);
        } else {
            collection.setStatus(CollectionStatus.ACTIVE);
        }
        collectionRepository.save(collection);
    }

    @Transactional
    public ClassCollection updateCollection(String userId, String collectionId, UpdateCollectionRequest request, MultipartFile logo) {
        ClassCollection collection = getCollection(collectionId);

        if (collection.getStatus() == CollectionStatus.BLOCKED) {
            throw new CollectionNotActiveException("Cannot edit a blocked collection");
        }

        if (!collection.getCreatedByUserId().equals(userId)) {
            throw new UserNotAuthorizedException("Only owner can edit collection");
        }

        if (request.name() != null) collection.setName(request.name());
        if (request.description() != null) collection.setDescription(request.description());
        if (request.targetAmount() != null) collection.setTargetAmount(request.targetAmount());
        if (request.endDate() != null) collection.setEndDate(request.endDate().atStartOfDay());

        if (logo != null && !logo.isEmpty()) {
            String fileName = fileStorageService.saveFile(logo);
            collection.setLogoUrl("http://localhost:8080/uploads/" + fileName);
        }

        return collectionRepository.save(collection);
    }

    @Transactional
    public void addAttachment(String userId, String collectionId, MultipartFile file) {
        ClassCollection collection = getCollection(collectionId);

        if (!collection.getCreatedByUserId().equals(userId)) {
            throw new UserNotAuthorizedException("Access denied");
        }

        String fileName = fileStorageService.saveFile(file);
        String fileUrl = "http://localhost:8080/uploads/" + fileName;

        List<String> files = collection.getFiles();
        if (files == null) files = new ArrayList<>();

        files.add(fileUrl);
        collection.setFiles(files);
        collectionRepository.save(collection);
    }


    @Transactional
    public void payForChild(String parentId, String collectionId, String childId, BigDecimal amount) {
        ClassCollection collection = getCollection(collectionId);
        if (collection.getStatus() != CollectionStatus.ACTIVE) {
            throw new CollectionNotActiveException("Collection is not active");
        }

        BankAccount parentAccount = bankAccountRepository.findByOwnerId(parentId)
                .orElseThrow(() -> new BankAccountNotFoundException("Parent bank account not found"));

        if (parentAccount.getAmount().compareTo(amount) < 0) {
            throw new InsufficientFundsException("Insufficient funds");
        }

        parentAccount.setAmount(parentAccount.getAmount().subtract(amount));

        Transaction transaction = Transaction.builder()
                .userId(parentId)
                .type(TransactionType.PAYMENT)
                .amount(amount.negate())
                .description("Payment for collection: " + collection.getName())
                .createdAt(LocalDateTime.now())
                .build();
        Transaction savedTransaction = transactionRepository.save(transaction);

        if(parentAccount.getTransactionsIds() == null) parentAccount.setTransactionsIds(new ArrayList<>());
        parentAccount.getTransactionsIds().add(savedTransaction.getId());
        bankAccountRepository.save(parentAccount);

        collection.setCurrentAmount(collection.getCurrentAmount().add(amount));

        List<String> childTransactions = collection.getPayments().getOrDefault(childId, new ArrayList<>());
        childTransactions.add(savedTransaction.getId());
        collection.getPayments().put(childId, childTransactions);

        collectionRepository.save(collection);
    }

    public ClassCollection getCollectionById(String collectionId) {
        return getCollection(collectionId);
    }

    public List<Transaction> getCollectionTransactions(String collectionId) {
        ClassCollection collection = getCollection(collectionId);
        return fetchAllTransactionsForCollection(collection);
    }

    @Transactional
    public void withdrawByTreasurer(String treasurerId, String collectionId, BigDecimal amount) {
        ClassCollection collection = getCollection(collectionId);

        if (collection.getStatus() != CollectionStatus.ACTIVE) {
            throw new CollectionNotActiveException("Cannot withdraw funds from inactive/blocked collection");
        }

        if (!collection.getCreatedByUserId().equals(treasurerId)) {
            throw new UserNotAuthorizedException("Only treasurer can withdraw funds");
        }

        if (collection.getCurrentAmount().compareTo(amount) < 0) {
            throw new InsufficientFundsException("Not enough funds in collection");
        }

        collection.setCurrentAmount(collection.getCurrentAmount().subtract(amount));
        collectionRepository.save(collection);

        BankAccount treasurerAccount = bankAccountRepository.findByOwnerId(treasurerId)
                .orElseThrow(() -> new BankAccountNotFoundException("Treasurer bank account not found"));

        treasurerAccount.setAmount(treasurerAccount.getAmount().add(amount));

        Transaction transaction = Transaction.builder()
                .userId(treasurerId)
                .type(TransactionType.WITHDRAWAL)
                .amount(amount)
                .description("Withdrawal from collection: " + collection.getName())
                .createdAt(LocalDateTime.now())
                .build();
        transactionRepository.save(transaction);

        if(treasurerAccount.getTransactionsIds() == null) treasurerAccount.setTransactionsIds(new ArrayList<>());
        treasurerAccount.getTransactionsIds().add(transaction.getId());

        bankAccountRepository.save(treasurerAccount);
    }

    @Transactional
    public void closeCollectionAndRefund(String userId, String collectionId) {
        ClassCollection collection = getCollection(collectionId);

        if (!collection.getCreatedByUserId().equals(userId)) {
            throw new UserNotAuthorizedException("Only treasurer can close collection");
        }

        if (collection.getStatus() == CollectionStatus.CLOSED) {
            throw new CollectionNotActiveException("Collection is already closed");
        }

        if (collection.getCurrentAmount().compareTo(BigDecimal.ZERO) > 0) {
            refundRemainingFunds(collection);
        }

        collection.setStatus(CollectionStatus.CLOSED);
        collection.setCurrentAmount(BigDecimal.ZERO);
        collectionRepository.save(collection);
    }

    private void refundRemainingFunds(ClassCollection collection) {
        collection.getPayments().values().forEach(transactionIds -> transactionIds.forEach(txId -> {
            Transaction originalTx = transactionRepository.findById(txId).orElse(null);


            if (originalTx != null && originalTx.getType() == TransactionType.PAYMENT) {
                BigDecimal amountToRefund = originalTx.getAmount().abs();

                BankAccount parentAccount = bankAccountRepository.findByOwnerId(originalTx.getUserId())
                        .orElseThrow(() -> new RuntimeException("Account not found for refund"));

                parentAccount.setAmount(parentAccount.getAmount().add(amountToRefund));

                Transaction refundTx = Transaction.builder()
                        .userId(originalTx.getUserId())
                        .type(TransactionType.REFUND)
                        .amount(amountToRefund)
                        .description("Refund for collection: " + collection.getName())
                        .createdAt(LocalDateTime.now())
                        .build();
                transactionRepository.save(refundTx);

                if(parentAccount.getTransactionsIds() == null) parentAccount.setTransactionsIds(new ArrayList<>());
                parentAccount.getTransactionsIds().add(refundTx.getId());

                bankAccountRepository.save(parentAccount);
            }
        }));
    }
    @Transactional
    public void depositByTreasurer(String treasurerId, String collectionId, BigDecimal amount) {
        ClassCollection collection = getCollection(collectionId);

        if (collection.getStatus() != CollectionStatus.ACTIVE) {
            throw new CollectionNotActiveException("Cannot deposit funds to inactive/blocked collection");
        }

        if (!collection.getCreatedByUserId().equals(treasurerId)) {
            throw new UserNotAuthorizedException("Only treasurer can make general deposits");
        }

        BankAccount treasurerAccount = bankAccountRepository.findByOwnerId(treasurerId)
                .orElseThrow(() -> new UserNotFoundException("Treasurer account not found"));

        if (treasurerAccount.getAmount().compareTo(amount) < 0) {
            throw new InsufficientFundsException("Insufficient funds");
        }
        treasurerAccount.setAmount(treasurerAccount.getAmount().subtract(amount));

        Transaction transaction = Transaction.builder()
                .userId(treasurerId)
                .type(TransactionType.PAYMENT)
                .amount(amount)
                .description("Treasurer deposit to collection: " + collection.getName())
                .createdAt(LocalDateTime.now())
                .build();

        Transaction userTx = transactionRepository.save(transaction);
        if(treasurerAccount.getTransactionsIds() == null) treasurerAccount.setTransactionsIds(new ArrayList<>());
        treasurerAccount.getTransactionsIds().add(userTx.getId());
        bankAccountRepository.save(treasurerAccount);

        collection.setCurrentAmount(collection.getCurrentAmount().add(amount));

        if (collection.getOperationalTransactionsIds() == null) {
            collection.setOperationalTransactionsIds(new ArrayList<>());
        }
        collection.getOperationalTransactionsIds().add(userTx.getId());

        collectionRepository.save(collection);
    }

    public byte[] generatePdfReport(String collectionId) {
        ClassCollection collection = getCollection(collectionId);
        List<Transaction> transactions = fetchAllTransactionsForCollection(collection);

        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document();
            PdfWriter.getInstance(document, out);

            document.open();

            // Title
            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 18);
            Paragraph title = new Paragraph("Collection report: " + collection.getName(), titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            document.add(title);
            document.add(new Paragraph(" "));


            document.add(new Paragraph("Goal: " + collection.getTargetAmount() + " PLN"));
            document.add(new Paragraph("Collected: " + collection.getCurrentAmount() + " PLN"));
            document.add(new Paragraph("Created At: " + LocalDateTime.now()));
            document.add(new Paragraph(" "));

            // Table
            PdfPTable table = new PdfPTable(4); // 4 columns
            table.setWidthPercentage(100);

            // Headers
            Stream.of("Date", "Type", "Amount", "Description")
                    .forEach(columnTitle -> {
                        PdfPCell header = new PdfPCell();
                        header.setPhrase(new Phrase(columnTitle));
                        header.setHorizontalAlignment(Element.ALIGN_CENTER);
                        table.addCell(header);
                    });

            // Rows
            for (Transaction tx : transactions) {
                table.addCell(tx.getCreatedAt().toLocalDate().toString());
                table.addCell(tx.getType().toString());
                table.addCell(tx.getAmount().toString() + " PLN");
                table.addCell(tx.getDescription());
            }

            document.add(table);
            document.close();

            return out.toByteArray();
        } catch (Exception e) {
            throw new PdfCreateException("Error generating PDF" + e);
        }
    }

    private List<Transaction> fetchAllTransactionsForCollection(ClassCollection collection) {
        List<String> allTxIds = new ArrayList<>();

        // Child transactions
        if (collection.getPayments() != null) {
            collection.getPayments().values().forEach(allTxIds::addAll);
        }

        // Operational, for example transaction of treasurer
        if (collection.getOperationalTransactionsIds() != null) {
            allTxIds.addAll(collection.getOperationalTransactionsIds());
        }

        return transactionRepository.findAllById(allTxIds);
    }

    public ClassCollection getCollection(String id) {
        return collectionRepository.findById(id)
                .orElseThrow(() -> new CollectionNotFoundException("Collection not found"));
    }

    // Get payment status for every child in class
    public List<ChildPaymentStatusResponse> getCollectionPaymentStatuses(String collectionId) {
        ClassCollection collection = getCollection(collectionId);

        SchoolClass schoolClass = schoolClassRepository.getSchoolClassByClassId(collection.getClassId())
                .orElseThrow(() -> new RuntimeException("School Class not found for this collection"));

        // Fetch All Children in the class
        List<Child> children = childRepository.findAllById(schoolClass.getChildrenIds());

        if (children.isEmpty()) {
            return new ArrayList<>();
        }

        //  Fetch All Parents
        List<String> parentIds = children.stream().map(Child::getParentId).toList();
        Map<String, User> parentsMap = userRepository.findAllById(parentIds).stream()
                .collect(Collectors.toMap(User::getId, Function.identity()));

        // Assuming TargetAmount is the total sum.
        // Target / Number of Children.
        BigDecimal expectedPerChild;
        if (collection.getTargetAmount().compareTo(BigDecimal.ZERO) > 0) {
            expectedPerChild = collection.getTargetAmount()
                    .divide(BigDecimal.valueOf(children.size()), 2, RoundingMode.HALF_UP);
        } else {
            expectedPerChild = BigDecimal.ZERO;
        }

        Map<String, BigDecimal> childPaidMap = new HashMap<>();

        // TransactionID -> Transaction Object
        List<String> allPaymentTxIds = collection.getPayments().values().stream()
                .flatMap(List::stream)
                .toList();

        Map<String, Transaction> transactionMap = transactionRepository.findAllById(allPaymentTxIds).stream()
                .collect(Collectors.toMap(Transaction::getId, Function.identity()));

        // Calculate sum per child
        collection.getPayments().forEach((childId, txIds) -> {
            BigDecimal sum = txIds.stream()
                    .map(transactionMap::get)
                    .filter(Objects::nonNull) // Safety check
                    .map(Transaction::getAmount)
                    .map(BigDecimal::abs) // Transaction stored as negative for payer? Usually positive for collection logic.
                    // Assuming in payForChild we stored it negative for User but we add absolute value here
                    // OR we specifically checked logic in payForChild.
                    // Let's assume absolute value to be safe as payment represents money IN.
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            childPaidMap.put(childId, sum);
        });

        // Response List
        return children.stream().map(child -> {
            User parent = parentsMap.get(child.getParentId());
            BigDecimal paid = childPaidMap.getOrDefault(child.getId(), BigDecimal.ZERO);

            String pFirstName = (parent != null) ? parent.getFirstName() : "Unknown";
            String pLastName = (parent != null) ? parent.getLastName() : "Parent";

            return new ChildPaymentStatusResponse(
                    pFirstName,
                    pLastName,
                    child.getFirstName(),
                    child.getLastName(),
                    paid.doubleValue(),
                    expectedPerChild.doubleValue()
            );
        }).toList();
    }

}