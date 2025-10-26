package org.app.springapp.controller;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.clientReport.ClientReportDTO;
import org.app.springapp.dto.clientReport.ClientReportInfo;
import org.app.springapp.model.ClientReport;
import org.app.springapp.service.ClientReportService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
@RequestMapping("/api/v1/client-report")
@RestController
@RequiredArgsConstructor
public class ClientReportController {
    private final ClientReportService clientReportService;

    @GetMapping
    public ResponseEntity<List<ClientReportDTO>> getClientReports(@RequestParam String clientId){
        return ResponseEntity.status(HttpStatus.OK).body(clientReportService.getClientReports(clientId));
    }

    @PostMapping
    public ResponseEntity<ClientReport> addClientReport(@RequestBody ClientReport report){
        return ResponseEntity.status(HttpStatus.OK).body(clientReportService.saveReport(report));
    }

    @DeleteMapping("/{reportId}")
    public ResponseEntity<ClientReportInfo> deleteReport(@PathVariable String reportId){
        return ResponseEntity.ok(clientReportService.deleteReport(reportId));
    }

    @GetMapping("/{reportID}")
    public ResponseEntity<ClientReportDTO> getClientReport(@PathVariable String reportID){
        return ResponseEntity.status(HttpStatus.OK).body(clientReportService.getClientReport(reportID));
    }

}
