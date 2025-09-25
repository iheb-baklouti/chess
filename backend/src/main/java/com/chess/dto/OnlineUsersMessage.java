package com.chess.dto;

import java.util.List;

public class OnlineUsersMessage {
    private List<UserSummary> users;
    private String timestamp;

    public OnlineUsersMessage() {}

    public OnlineUsersMessage(List<UserSummary> users, String timestamp) {
        this.users = users;
        this.timestamp = timestamp;
    }

    // Getters and Setters
    public List<UserSummary> getUsers() { return users; }
    public void setUsers(List<UserSummary> users) { this.users = users; }

    public String getTimestamp() { return timestamp; }
    public void setTimestamp(String timestamp) { this.timestamp = timestamp; }
}