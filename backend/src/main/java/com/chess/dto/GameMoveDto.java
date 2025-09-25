package com.chess.dto;

public class GameMoveDto {
    private Long id;
    private String gameId;
    private Integer moveNo;
    private String from;
    private String to;
    private String piece;
    private String promotion;
    private String san;
    private String fenAfter;
    private String playedBy;
    private String playedAt;

    public GameMoveDto() {}

    public GameMoveDto(Long id, String gameId, Integer moveNo, String from, String to, 
                      String piece, String promotion, String san, String fenAfter, 
                      String playedBy, String playedAt) {
        this.id = id;
        this.gameId = gameId;
        this.moveNo = moveNo;
        this.from = from;
        this.to = to;
        this.piece = piece;
        this.promotion = promotion;
        this.san = san;
        this.fenAfter = fenAfter;
        this.playedBy = playedBy;
        this.playedAt = playedAt;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getGameId() { return gameId; }
    public void setGameId(String gameId) { this.gameId = gameId; }

    public Integer getMoveNo() { return moveNo; }
    public void setMoveNo(Integer moveNo) { this.moveNo = moveNo; }

    public String getFrom() { return from; }
    public void setFrom(String from) { this.from = from; }

    public String getTo() { return to; }
    public void setTo(String to) { this.to = to; }

    public String getPiece() { return piece; }
    public void setPiece(String piece) { this.piece = piece; }

    public String getPromotion() { return promotion; }
    public void setPromotion(String promotion) { this.promotion = promotion; }

    public String getSan() { return san; }
    public void setSan(String san) { this.san = san; }

    public String getFenAfter() { return fenAfter; }
    public void setFenAfter(String fenAfter) { this.fenAfter = fenAfter; }

    public String getPlayedBy() { return playedBy; }
    public void setPlayedBy(String playedBy) { this.playedBy = playedBy; }

    public String getPlayedAt() { return playedAt; }
    public void setPlayedAt(String playedAt) { this.playedAt = playedAt; }
}