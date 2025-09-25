package com.chess.repository;

import com.chess.model.Game;
import com.chess.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface GameRepository extends JpaRepository<Game, UUID> {
    @Query("SELECT g FROM Game g WHERE g.whiteUser = :user OR g.blackUser = :user")
    List<Game> findGamesByUser(User user);
    
    @Query("SELECT g FROM Game g WHERE (g.whiteUser = :user OR g.blackUser = :user) AND g.status = 'ONGOING'")
    Optional<Game> findActiveGameByUser(User user);
}