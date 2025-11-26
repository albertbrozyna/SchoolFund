package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.child.ChildPaymentStatusResponse;
import org.app.springapp.dto.collections.CreateCollectionRequest;
import org.app.springapp.dto.collections.UpdateCollectionRequest;
import org.app.springapp.model.ClassCollection;
import org.app.springapp.model.Transaction;
import org.app.springapp.service.ClassCollectionService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.math.BigDecimal;
import java.util.List;

@RequestMapping("/api/v1/collections")
@RestController
@RequiredArgsConstructor
public class ClassCollectionController {

    private final ClassCollectionService collectionService;

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ClassCollection> createCollection(
            @RequestPart("data") CreateCollectionRequest request,
            @RequestPart(value = "logo", required = false) MultipartFile logo,
            @RequestParam String userId
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(collectionService.createCollection(userId, request, logo));
    }

    @PutMapping(value = "/{collectionId}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<ClassCollection> updateCollection(
            @PathVariable String collectionId,
            @RequestPart(value = "data", required = false) UpdateCollectionRequest request,
            @RequestPart(value = "logo", required = false) MultipartFile logo,
            @RequestParam String userId
    ) {
        UpdateCollectionRequest safeRequest = request != null ? request : new UpdateCollectionRequest(null, null, null, null);
        return ResponseEntity.ok(collectionService.updateCollection(userId, collectionId, safeRequest, logo));
    }

    @PostMapping(value = "/{collectionId}/attachments", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<Void> addAttachment(
            @PathVariable String collectionId,
            @RequestPart("file") MultipartFile file,
            @RequestParam String userId
    ) {
        collectionService.addAttachment(userId, collectionId, file);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{collectionId}/pay")
    public ResponseEntity<Void> payForChild(
            @PathVariable String collectionId,
            @RequestParam String parentId,
            @RequestParam String childId,
            @RequestParam BigDecimal amount
    ) {
        collectionService.payForChild(parentId, collectionId, childId, amount);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{collectionId}/withdraw")
    public ResponseEntity<Void> withdraw(
            @PathVariable String collectionId,
            @RequestParam String treasurerId,
            @RequestParam BigDecimal amount
    ) {
        collectionService.withdrawByTreasurer(treasurerId, collectionId, amount);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{collectionId}/close")
    public ResponseEntity<Void> closeCollection(@PathVariable String collectionId, @RequestParam String userId) {
        collectionService.closeCollectionAndRefund(userId, collectionId);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/{collectionId}")
    public ResponseEntity<ClassCollection> getCollection(@PathVariable String collectionId) {
        return ResponseEntity.ok(collectionService.getCollectionById(collectionId));
    }

    @GetMapping("/{collectionId}/transactions")
    public ResponseEntity<List<Transaction>> getTransactions(@PathVariable String collectionId) {
        return ResponseEntity.ok(collectionService.getCollectionTransactions(collectionId));
    }

    @PostMapping("/{collectionId}/treasurer-deposit")
    public ResponseEntity<Void> depositByTreasurer(
            @PathVariable String collectionId,
            @RequestParam String treasurerId,
            @RequestParam BigDecimal amount
    ) {
        collectionService.depositByTreasurer(treasurerId, collectionId, amount);
        return ResponseEntity.ok().build();
    }

    @GetMapping(value = "/{collectionId}/report", produces = MediaType.APPLICATION_PDF_VALUE)
    public ResponseEntity<byte[]> generateReport(@PathVariable String collectionId) {
        byte[] pdfBytes = collectionService.generatePdfReport(collectionId);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentDispositionFormData("attachment", "report_" + collectionId + ".pdf");
        headers.setContentType(MediaType.APPLICATION_PDF);

        return ResponseEntity.ok()
                .headers(headers)
                .body(pdfBytes);
    }

    @GetMapping("/{collectionId}/payment-status")
    public ResponseEntity<List<ChildPaymentStatusResponse>> getCollectionPaymentStatus(
            @PathVariable String collectionId
    ) {
        return ResponseEntity.ok(collectionService.getCollectionPaymentStatuses(collectionId));
    }

}