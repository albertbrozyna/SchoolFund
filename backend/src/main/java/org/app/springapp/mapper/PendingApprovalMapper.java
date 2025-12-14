package org.app.springapp.mapper;

import org.mapstruct.*;
import org.app.springapp.dto.*;
import org.app.springapp.entity.*;

@Mapper(componentModel = "spring")
public interface PendingApprovalMapper {
    PendingApprovalDTO toDTO(PendingApproval pendingApproval);
    PendingApproval toEntity(PendingApprovalDTO dto);
}
