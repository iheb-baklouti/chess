package com.chess.dto;

public class AuthResponse {
    private String token;
    private UserSummary user;

    public AuthResponse() {}

    public AuthResponse(String token, UserSummary user) {
        this.token = token;
        this.user = user;
    }

    // Getters and Setters
    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public UserSummary getUser() { return user; }
    public void setUser(UserSummary user) { this.user = user; }
}