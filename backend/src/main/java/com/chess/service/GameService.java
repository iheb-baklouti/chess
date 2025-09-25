package com.chess.service;

import com.chess.dto.*;
import com.chess.model.Game;
import com.chess.model.Move;
import com.chess.model.User;
import com.chess.repository.GameRepository;
import com.chess.repository.MoveRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class GameService {

    @Autowired
    private GameRepository gameRepository;

    @Autowired
    private MoveRepository moveRepository;

    @Autowired
    private UserService userService;

    @Transactional
    public Game createGame(User user1, User user2) {
        // Randomly assign colors
        Random random = new Random();
        User whiteUser = random.nextBoolean() ? user1 : user2;
        User blackUser = whiteUser.equals(user1) ? user2 : user1;

        Game game = new Game(whiteUser, blackUser);
        game.setStatus(Game.GameStatus.ONGOING);
        
        return gameRepository.save(game);
    }

    public Optional<Game> findById(UUID gameId) {
        return gameRepository.findById(gameId);
    }

    public GameSnapshot getGameSnapshot(UUID gameId) {
        Game game = gameRepository.findById(gameId)
                .orElseThrow(() -> new RuntimeException("Game not found"));

        List<Move> moves = moveRepository.findByGameOrderByMoveNoAsc(game);
        List<GameMoveDto> moveDtos = moves.stream()
                .map(this::convertToMoveDto)
                .collect(Collectors.toList());

        return new GameSnapshot(
                gameId.toString(),
                new UserSummary(game.getWhiteUser().getId().toString(), game.getWhiteUser().getUsername()),
                new UserSummary(game.getBlackUser().getId().toString(), game.getBlackUser().getUsername()),
                game.getTurn().name(),
                game.getFen(),
                moveDtos,
                game.getStatus().name()
        );
    }

    @Transactional
    public GameEvent playMove(UUID gameId, String username, MoveCommand moveCommand) {
        Game game = gameRepository.findById(gameId)
                .orElseThrow(() -> new RuntimeException("Game not found"));

        User user = userService.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Validate it's the player's turn
        if (!isPlayerTurn(game, user)) {
            throw new RuntimeException("Not your turn");
        }

        // Basic validation
        if (moveCommand.getFrom().equals(moveCommand.getTo())) {
            throw new RuntimeException("Invalid move: from and to squares are the same");
        }

        // Get next move number
        Integer moveCount = moveRepository.countMovesByGame(game);
        int nextMoveNo = moveCount + 1;

        // Create move record
        Move move = new Move();
        move.setGame(game);
        move.setMoveNo(nextMoveNo);
        move.setFromSquare(moveCommand.getFrom());
        move.setToSquare(moveCommand.getTo());
        move.setPromotion(moveCommand.getPromotion());
        move.setPlayedBy(user);

        // Simple FEN update (in real implementation, use chess library)
        String newFen = updateFenAfterMove(game.getFen(), moveCommand);
        move.setFenAfter(newFen);
        move.setSan(moveCommand.getFrom() + moveCommand.getTo()); // Simplified SAN

        // Update game state
        game.setFen(newFen);
        game.setTurn(game.getTurn() == Game.PlayerTurn.WHITE ? Game.PlayerTurn.BLACK : Game.PlayerTurn.WHITE);
        game.setUpdatedAt(LocalDateTime.now());

        // Save
        moveRepository.save(move);
        gameRepository.save(game);

        // Create game event
        MoveDto moveDto = new MoveDto(moveCommand.getFrom(), moveCommand.getTo(), moveCommand.getPromotion());
        return new GameEvent(
                "MOVE",
                gameId.toString(),
                user.getId().toString(),
                moveDto,
                nextMoveNo,
                newFen,
                game.getTurn().name(),
                null
        );
    }

    private boolean isPlayerTurn(Game game, User user) {
        if (game.getTurn() == Game.PlayerTurn.WHITE) {
            return game.getWhiteUser().getId().equals(user.getId());
        } else {
            return game.getBlackUser().getId().equals(user.getId());
        }
    }

    private String updateFenAfterMove(String currentFen, MoveCommand moveCommand) {
        // Simplified FEN update - in real implementation, use proper chess library
        // For now, just return the current FEN with updated move counter
        String[] fenParts = currentFen.split(" ");
        if (fenParts.length >= 6) {
            // Toggle active color
            fenParts[1] = fenParts[1].equals("w") ? "b" : "w";
            // Increment halfmove clock (simplified)
            int halfmove = Integer.parseInt(fenParts[4]) + 1;
            fenParts[4] = String.valueOf(halfmove);
            // Update fullmove number if black just moved
            if (fenParts[1].equals("w")) {
                int fullmove = Integer.parseInt(fenParts[5]) + 1;
                fenParts[5] = String.valueOf(fullmove);
            }
            return String.join(" ", fenParts);
        }
        return currentFen;
    }

    private GameMoveDto convertToMoveDto(Move move) {
        return new GameMoveDto(
                move.getId(),
                move.getGame().getId().toString(),
                move.getMoveNo(),
                move.getFromSquare(),
                move.getToSquare(),
                move.getPiece(),
                move.getPromotion(),
                move.getSan(),
                move.getFenAfter(),
                move.getPlayedBy().getId().toString(),
                move.getPlayedAt().toString()
        );
    }
}