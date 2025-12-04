package org.app.springapp.mapper;

import org.mapstruct.*;
import org.app.springapp.dto.*;
import org.app.springapp.entity.*;

@Mapper(componentModel = "spring")
public interface WithdrawalMapper {
    WithdrawalDTO toDTO(Withdrawal withdrawal);
    Withdrawal toEntity(WithdrawalDTO dto);
}
