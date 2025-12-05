package org.app.springapp.dto;

import lombok.Data;

@Data
public class WithdrawRequestDTO {
    private double amount;
    private String iban;
}
