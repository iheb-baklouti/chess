package com.chess.controller;

import com.chess.dto.*;
import com.chess.model.User;
import com.chess.security.JwtUtil;
import com.chess.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"http://localhost:4200", "http://127.0.0.1:4200"})
public class AuthController {

    @Autowired
    private UserService userService;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping("/signup")
    public ResponseEntity<?> signup(@RequestBody SignupRequest request) {
        System.out.println("Signup request received for username: " + request.getUsername());
        try {
            User user = userService.createUser(request.getUsername(), request.getPassword());
            String token = jwtUtil.generateToken(user.getUsername());
            
            UserSummary userSummary = new UserSummary(user.getId().toString(), user.getUsername());
            AuthResponse response = new AuthResponse(token, userSummary);
            
            System.out.println("Signup successful for user: " + user.getUsername());
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            System.err.println("Signup error: " + e.getMessage());
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest request) {
        System.out.println("Login request received for username: " + request.getUsername());
        try {
            User user = userService.findByUsername(request.getUsername())
                    .orElseThrow(() -> new RuntimeException("User not found"));

            if (!userService.validatePassword(user, request.getPassword())) {
                System.err.println("Invalid password for user: " + request.getUsername());
                return ResponseEntity.badRequest().body("Invalid credentials");
            }

            String token = jwtUtil.generateToken(user.getUsername());
            UserSummary userSummary = new UserSummary(user.getId().toString(), user.getUsername());
            AuthResponse response = new AuthResponse(token, userSummary);

            System.out.println("Login successful for user: " + user.getUsername());
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            System.err.println("Login error: " + e.getMessage());
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
}