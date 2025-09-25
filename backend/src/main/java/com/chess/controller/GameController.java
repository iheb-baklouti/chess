package com.chess.controller;

import com.chess.dto.GameSnapshot;
import com.chess.service.GameService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/games")
@CrossOrigin(origins = {"http://localhost:4200", "http://127.0.0.1:4200"})
public class GameController {

    @Autowired
    private GameService gameService;

    @GetMapping("/{id}")
    public ResponseEntity<?> getGame(@PathVariable String id) {
        System.out.println("Get game request for ID: " + id);
        try {
            UUID gameId = UUID.fromString(id);
            GameSnapshot snapshot = gameService.getGameSnapshot(gameId);
            System.out.println("Game snapshot retrieved successfully");
            return ResponseEntity.ok(snapshot);
        } catch (RuntimeException e) {
            System.err.println("Get game error: " + e.getMessage());
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
}