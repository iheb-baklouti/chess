package com.chess.service;

import com.chess.dto.OnlineUsersMessage;
import com.chess.dto.UserSummary;
import com.chess.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
public class PresenceService {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private UserService userService;

    private final Map<String, String> sessionToUsername = new ConcurrentHashMap<>();
    private final Map<String, LocalDateTime> userLastSeen = new ConcurrentHashMap<>();

    public void onConnect(String sessionId, String username) {
        sessionToUsername.put(sessionId, username);
        userLastSeen.put(username, LocalDateTime.now());
        publishOnlineUsers();
    }

    public void onDisconnect(String sessionId) {
        String username = sessionToUsername.remove(sessionId);
        if (username != null) {
            userLastSeen.put(username, LocalDateTime.now());
            publishOnlineUsers();
        }
    }

    public void publishOnlineUsers() {
        List<UserSummary> onlineUsers = sessionToUsername.values().stream()
                .distinct()
                .map(username -> userService.findByUsername(username))
                .filter(userOpt -> userOpt.isPresent())
                .map(userOpt -> {
                    User user = userOpt.get();
                    return new UserSummary(user.getId().toString(), user.getUsername(), "online");
                })
                .collect(Collectors.toList());

        OnlineUsersMessage message = new OnlineUsersMessage(onlineUsers, LocalDateTime.now().toString());
        messagingTemplate.convertAndSend("/topic/online", message);
    }

    public boolean isUserOnline(String username) {
        return sessionToUsername.containsValue(username);
    }

    public List<UserSummary> getOnlineUsers() {
        return sessionToUsername.values().stream()
                .distinct()
                .map(username -> userService.findByUsername(username))
                .filter(userOpt -> userOpt.isPresent())
                .map(userOpt -> {
                    User user = userOpt.get();
                    return new UserSummary(user.getId().toString(), user.getUsername(), "online");
                })
                .collect(Collectors.toList());
    }
}