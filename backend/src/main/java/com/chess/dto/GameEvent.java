package com.chess.dto;

public class GameEvent {
    private String type;
    private String gameId;
    private String byUserId;
    private MoveDto move;
    private Integer moveNo;
    private String fen;
    private String turn;
    private String message;

    public GameEvent() {}

    public GameEvent(String type, String gameId, String byUserId, MoveDto move, 
                    Integer moveNo, String fen, String turn, String message) {
        this.type = type;
        this.gameId = gameId;
        this.byUserId = byUserId;
        this.move = move;
        this.moveNo = moveNo;
        this.fen = fen;
        this.turn = turn;
        this.message = message;
    }

    // Getters and Setters
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }

    public String getGameId() { return gameId; }
    public void setGameId(String gameId) { this.gameId = gameId; }

    public String getByUserId() { return byUserId; }
    public void setByUserId(String byUserId) { this.byUserId = byUserId; }

    public MoveDto getMove() { return move; }
    public void setMove(MoveDto move) { this.move = move; }

    public Integer getMoveNo() { return moveNo; }
    public void setMoveNo(Integer moveNo) { this.moveNo = moveNo; }

    public String getFen() { return fen; }
    public void setFen(String fen) { this.fen = fen; }

    public String getTurn() { return turn; }
    public void setTurn(String turn) { this.turn = turn; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
}