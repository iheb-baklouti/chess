package com.chess.dto;

public class InvitationResult {
    private String invitationId;
    private String status;
    private String gameId;
    private String message;

    public InvitationResult() {}

    public InvitationResult(String invitationId, String status, String gameId, String message) {
        this.invitationId = invitationId;
        this.status = status;
        this.gameId = gameId;
        this.message = message;
    }

    // Getters and Setters
    public String getInvitationId() { return invitationId; }
    public void setInvitationId(String invitationId) { this.invitationId = invitationId; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getGameId() { return gameId; }
    public void setGameId(String gameId) { this.gameId = gameId; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}