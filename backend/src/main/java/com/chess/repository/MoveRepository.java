package com.chess.repository;

import com.chess.model.Game;
import com.chess.model.Move;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface MoveRepository extends JpaRepository<Move, Long> {
    List<Move> findByGameOrderByMoveNoAsc(Game game);
    
    @Query("SELECT COUNT(m) FROM Move m WHERE m.game = :game")
    Integer countMovesByGame(Game game);
}