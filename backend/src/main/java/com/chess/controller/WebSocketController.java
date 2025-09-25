package com.chess.controller;

import com.chess.dto.*;
import com.chess.service.GameService;
import com.chess.service.InvitationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import java.security.Principal;
import java.util.UUID;

@Controller
public class WebSocketController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private InvitationService invitationService;

    @Autowired
    private GameService gameService;

    @MessageMapping("/invitations/send")
    public void sendInvitation(@Payload InviteCommand command, Principal principal) {
        try {
            invitationService.sendInvitation(principal.getName(), command.getToUserId());
        } catch (Exception e) {
            System.err.println("Error sending invitation: " + e.getMessage());
        }
    }

    @MessageMapping("/invitations/{invitationId}/respond")
    public void respondToInvitation(@DestinationVariable String invitationId,
                                   @Payload InvitationResponse response,
                                   Principal principal) {
        try {
            invitationService.respondToInvitation(invitationId, response.isAccept(), principal.getName());
        } catch (Exception e) {
            System.err.println("Error responding to invitation: " + e.getMessage());
        }
    }

    @MessageMapping("/games/{gameId}/join")
    public void joinGame(@DestinationVariable String gameId, Principal principal) {
        try {
            UUID id = UUID.fromString(gameId);
            GameSnapshot snapshot = gameService.getGameSnapshot(id);
            messagingTemplate.convertAndSend("/topic/games/" + gameId, snapshot);
        } catch (Exception e) {
            System.err.println("Error joining game: " + e.getMessage());
        }
    }

    @MessageMapping("/games/{gameId}/move")
    public void makeMove(@DestinationVariable String gameId,
                        @Payload MoveCommand command,
                        Principal principal) {
        try {
            UUID id = UUID.fromString(gameId);
            GameEvent event = gameService.playMove(id, principal.getName(), command);
            messagingTemplate.convertAndSend("/topic/games/" + gameId, event);
        } catch (Exception e) {
            System.err.println("Error making move: " + e.getMessage());
        }
    }
}