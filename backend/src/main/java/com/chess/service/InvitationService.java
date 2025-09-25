package com.chess.service;

import com.chess.dto.InvitationMessage;
import com.chess.dto.InvitationResult;
import com.chess.dto.UserSummary;
import com.chess.model.Game;
import com.chess.model.Invitation;
import com.chess.model.User;
import com.chess.repository.InvitationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Service
public class InvitationService {

    @Autowired
    private InvitationRepository invitationRepository;

    @Autowired
    private UserService userService;

    @Autowired
    private GameService gameService;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Transactional
    public void sendInvitation(String fromUsername, String toUserId) {
        User fromUser = userService.findByUsername(fromUsername)
                .orElseThrow(() -> new RuntimeException("From user not found"));

        User toUser = userService.findById(UUID.fromString(toUserId))
                .orElseThrow(() -> new RuntimeException("To user not found"));

        // Create invitation
        Invitation invitation = new Invitation(fromUser, toUser);
        invitation = invitationRepository.save(invitation);

        // Send notification to target user
        InvitationMessage message = new InvitationMessage(
                invitation.getId().toString(),
                new UserSummary(fromUser.getId().toString(), fromUser.getUsername()),
                invitation.getCreatedAt().toString()
        );

        messagingTemplate.convertAndSendToUser(
                toUser.getUsername(),
                "/queue/invitations",
                message
        );
    }

    @Transactional
    public void respondToInvitation(String invitationId, boolean accept, String username) {
        Invitation invitation = invitationRepository.findById(UUID.fromString(invitationId))
                .orElseThrow(() -> new RuntimeException("Invitation not found"));

        User respondingUser = userService.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Verify the user is the intended recipient
        if (!invitation.getToUser().getId().equals(respondingUser.getId())) {
            throw new RuntimeException("Not authorized to respond to this invitation");
        }

        invitation.setRespondedAt(LocalDateTime.now());

        if (accept) {
            invitation.setStatus(Invitation.InvitationStatus.ACCEPTED);
            
            // Create game
            Game game = gameService.createGame(invitation.getFromUser(), invitation.getToUser());
            
            // Notify both users
            InvitationResult result = new InvitationResult(
                    invitationId,
                    "ACCEPTED",
                    game.getId().toString(),
                    "Game created successfully"
            );

            messagingTemplate.convertAndSendToUser(
                    invitation.getFromUser().getUsername(),
                    "/queue/invitations",
                    result
            );

            messagingTemplate.convertAndSendToUser(
                    invitation.getToUser().getUsername(),
                    "/queue/invitations",
                    result
            );
        } else {
            invitation.setStatus(Invitation.InvitationStatus.DECLINED);
            
            // Notify sender
            InvitationResult result = new InvitationResult(
                    invitationId,
                    "DECLINED",
                    null,
                    "Invitation declined"
            );

            messagingTemplate.convertAndSendToUser(
                    invitation.getFromUser().getUsername(),
                    "/queue/invitations",
                    result
            );
        }

        invitationRepository.save(invitation);
    }
}