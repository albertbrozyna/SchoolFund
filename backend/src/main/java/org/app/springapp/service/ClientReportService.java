package org.app.springapp.service;

import lombok.RequiredArgsConstructor;
import org.app.springapp.dto.clientReport.ClientReportDTO;
import org.app.springapp.dto.clientReport.ClientReportInfo;
import org.app.springapp.exception.report.ReportException;
import org.app.springapp.model.ClientReport;
import org.app.springapp.model.User;
import org.app.springapp.repository.ClientReportRepository;
import org.app.springapp.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class ClientReportService {

    private final ClientReportRepository clientReportRepository;
    private final UserRepository userRepository;

    public ClientReportDTO mapClientReportToDTO(ClientReport clientReport) {
        return new ClientReportDTO(clientReport.getId(),
                clientReport.getClientId(),
                clientReport.getDate(),
                clientReport.getWeightKg(),
                clientReport.getWaistCm(),
                clientReport.getHipsCm(),
                clientReport.getThighCm(),
                clientReport.getArmCm(),
                clientReport.getBellyCm(),
                clientReport.getDietMood(),
                clientReport.getPhotoUrls()
        );
    }

    public List<ClientReportDTO> getClientReports(String clientId){
        // Check if client exists
        Optional<User> user = userRepository.findById(clientId);

        if(user.isEmpty()){
            throw new ReportException("Client with this Id don't exists");
        }

        List<ClientReport> clientReportList = clientReportRepository.findAllByClientId(clientId);

        List<ClientReportDTO> clientReportDTOS = new ArrayList<>();

        for(ClientReport report : clientReportList){
            clientReportDTOS.add(mapClientReportToDTO(report));
        }

        return clientReportDTOS;
    }

    public  ClientReport saveReport(ClientReport report){
        return clientReportRepository.save(report);
    }

    public ClientReportInfo deleteReport(String reportId){
        // Check if this reports exists

        Optional<ClientReport> report = clientReportRepository.findById(reportId);

        if(report.isEmpty()){
            throw new ReportException("Report with this id don't exists");
        }

        clientReportRepository.delete(report.get());

        return new ClientReportInfo("Report deleted successfully");
    }

    public ClientReportDTO getClientReport(String reportId){
        // Check if this reports exists
        Optional<ClientReport> report = clientReportRepository.findById(reportId);

        if(report.isEmpty()){
            throw new ReportException("Report with this id don't exists");
        }

        return mapClientReportToDTO(report.get());
    }

    public void deleteAll(){
        clientReportRepository.deleteAll();
    }

}
