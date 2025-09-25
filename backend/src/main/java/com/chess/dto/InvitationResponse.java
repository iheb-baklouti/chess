package com.chess.dto;

public class InvitationResponse {
    private boolean accept;

    public InvitationResponse() {}

    public InvitationResponse(boolean accept) {
        this.accept = accept;
    }

    // Getters and Setters
    public boolean isAccept() { return accept; }
    public void setAccept(boolean accept) { this.accept = accept; }
}