package com.chess.repository;

import com.chess.model.Invitation;
import com.chess.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface InvitationRepository extends JpaRepository<Invitation, UUID> {
    List<Invitation> findByToUserAndStatus(User toUser, Invitation.InvitationStatus status);
    List<Invitation> findByFromUserAndStatus(User fromUser, Invitation.InvitationStatus status);
}