package com.chess.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "moves")
public class Move {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "game_id", nullable = false)
    private Game game;

    @Column(name = "move_no", nullable = false)
    private Integer moveNo;

    @Column(name = "from_square", nullable = false, length = 2)
    private String fromSquare;

    @Column(name = "to_square", nullable = false, length = 2)
    private String toSquare;

    @Column(length = 10)
    private String piece;

    @Column(length = 1)
    private String promotion;

    @Column(length = 10)
    private String san;

    @Column(name = "fen_after", nullable = false, columnDefinition = "TEXT")
    private String fenAfter;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "played_by", nullable = false)
    private User playedBy;

    @Column(name = "played_at", nullable = false)
    private LocalDateTime playedAt;

    public Move() {
        this.playedAt = LocalDateTime.now();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Game getGame() { return game; }
    public void setGame(Game game) { this.game = game; }

    public Integer getMoveNo() { return moveNo; }
    public void setMoveNo(Integer moveNo) { this.moveNo = moveNo; }

    public String getFromSquare() { return fromSquare; }
    public void setFromSquare(String fromSquare) { this.fromSquare = fromSquare; }

    public String getToSquare() { return toSquare; }
    public void setToSquare(String toSquare) { this.toSquare = toSquare; }

    public String getPiece() { return piece; }
    public void setPiece(String piece) { this.piece = piece; }

    public String getPromotion() { return promotion; }
    public void setPromotion(String promotion) { this.promotion = promotion; }

    public String getSan() { return san; }
    public void setSan(String san) { this.san = san; }

    public String getFenAfter() { return fenAfter; }
    public void setFenAfter(String fenAfter) { this.fenAfter = fenAfter; }

    public User getPlayedBy() { return playedBy; }
    public void setPlayedBy(User playedBy) { this.playedBy = playedBy; }

    public LocalDateTime getPlayedAt() { return playedAt; }
    public void setPlayedAt(LocalDateTime playedAt) { this.playedAt = playedAt; }
}