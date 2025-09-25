package com.chess.dto;

public class InvitationMessage {
    private String id;
    private UserSummary fromUser;
    private String createdAt;

    public InvitationMessage() {}

    public InvitationMessage(String id, UserSummary fromUser, String createdAt) {
        this.id = id;
        this.fromUser = fromUser;
        this.createdAt = createdAt;
    }

    // Getters and Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public UserSummary getFromUser() { return fromUser; }
    public void setFromUser(UserSummary fromUser) { this.fromUser = fromUser; }

    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
}