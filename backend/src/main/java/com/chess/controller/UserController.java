package com.chess.controller;

import com.chess.dto.UserSummary;
import com.chess.model.User;
import com.chess.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {"http://localhost:4200", "http://127.0.0.1:4200"})
public class UserController {

    @Autowired
    private UserService userService;

    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication authentication) {
        System.out.println("Get current user request for: " + authentication.getName());
        try {
            String username = authentication.getName();
            User user = userService.findByUsername(username)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            UserSummary userSummary = new UserSummary(user.getId().toString(), user.getUsername());
            System.out.println("Current user response: " + userSummary.getUsername());
            return ResponseEntity.ok(userSummary);
        } catch (RuntimeException e) {
            System.err.println("Get current user error: " + e.getMessage());
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
}