package com.chess.dto;

public class InviteCommand {
    private String toUserId;

    public InviteCommand() {}

    public InviteCommand(String toUserId) {
        this.toUserId = toUserId;
    }

    // Getters and Setters
    public String getToUserId() { return toUserId; }
    public void setToUserId(String toUserId) { this.toUserId = toUserId; }
}