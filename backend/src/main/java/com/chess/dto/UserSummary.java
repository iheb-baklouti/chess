package com.chess.dto;

public class UserSummary {
    private String id;
    private String username;
    private String status;

    public UserSummary() {}

    public UserSummary(String id, String username) {
        this.id = id;
        this.username = username;
        this.status = "online";
    }

    public UserSummary(String id, String username, String status) {
        this.id = id;
        this.username = username;
        this.status = status;
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}