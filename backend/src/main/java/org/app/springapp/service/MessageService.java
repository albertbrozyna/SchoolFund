package org.app.springapp.service;

import org.app.springapp.entity.*;
import java.util.*;

public interface MessageService {
    List<Message> getForParent(String parentId);
    Message send(Message message);
    void markAsRead(String messageId);
}
