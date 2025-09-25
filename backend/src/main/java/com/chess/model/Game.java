package com.chess.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "games")
public class Game {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "white_user_id", nullable = false)
    private User whiteUser;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "black_user_id", nullable = false)
    private User blackUser;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private GameStatus status = GameStatus.CREATED;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PlayerTurn turn = PlayerTurn.WHITE;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String fen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    public Game() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    public Game(User whiteUser, User blackUser) {
        this();
        this.whiteUser = whiteUser;
        this.blackUser = blackUser;
    }

    // Getters and Setters
    public UUID getId() { return id; }
    public void setId(UUID id) { this.id = id; }

    public User getWhiteUser() { return whiteUser; }
    public void setWhiteUser(User whiteUser) { this.whiteUser = whiteUser; }

    public User getBlackUser() { return blackUser; }
    public void setBlackUser(User blackUser) { this.blackUser = blackUser; }

    public GameStatus getStatus() { return status; }
    public void setStatus(GameStatus status) { this.status = status; }

    public PlayerTurn getTurn() { return turn; }
    public void setTurn(PlayerTurn turn) { this.turn = turn; }

    public String getFen() { return fen; }
    public void setFen(String fen) { this.fen = fen; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public enum GameStatus {
        CREATED, ONGOING, FINISHED, ABORTED
    }

    public enum PlayerTurn {
        WHITE, BLACK
    }
}