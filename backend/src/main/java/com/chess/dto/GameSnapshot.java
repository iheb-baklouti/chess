package com.chess.dto;

import java.util.List;

public class GameSnapshot {
    private String gameId;
    private UserSummary white;
    private UserSummary black;
    private String turn;
    private String fen;
    private List<GameMoveDto> moves;
    private String status;

    public GameSnapshot() {}

    public GameSnapshot(String gameId, UserSummary white, UserSummary black, String turn, 
                       String fen, List<GameMoveDto> moves, String status) {
        this.gameId = gameId;
        this.white = white;
        this.black = black;
        this.turn = turn;
        this.fen = fen;
        this.moves = moves;
        this.status = status;
    }

    // Getters and Setters
    public String getGameId() { return gameId; }
    public void setGameId(String gameId) { this.gameId = gameId; }

    public UserSummary getWhite() { return white; }
    public void setWhite(UserSummary white) { this.white = white; }

    public UserSummary getBlack() { return black; }
    public void setBlack(UserSummary black) { this.black = black; }

    public String getTurn() { return turn; }
    public void setTurn(String turn) { this.turn = turn; }

    public String getFen() { return fen; }
    public void setFen(String fen) { this.fen = fen; }

    public List<GameMoveDto> getMoves() { return moves; }
    public void setMoves(List<GameMoveDto> moves) { this.moves = moves; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}