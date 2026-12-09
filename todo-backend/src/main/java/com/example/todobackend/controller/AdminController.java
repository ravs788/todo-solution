package com.example.todobackend.controller;

import com.example.todobackend.model.User;
import com.example.todobackend.repository.UserRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserRepository userRepository;

    public AdminController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Get all users with status PENDING
    @GetMapping("/pending-users")
    public ResponseEntity<List<UserSummary>> getPendingUsers() {
        return ResponseEntity.ok(userRepository.findByStatus("PENDING").stream()
                .map(UserSummary::from).toList());
    }

    // Approve a user by id
    @PostMapping("/approve-user/{id}")
    public ResponseEntity<?> approveUser(@PathVariable Long id) {
        Optional<User> opt = userRepository.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        User user = opt.get();
        user.setStatus("ACTIVE");
        userRepository.save(user);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/all-users")
    public ResponseEntity<List<UserSummary>> getAllUsers() {
        return ResponseEntity.ok(userRepository.findAll().stream()
                .map(UserSummary::from).toList());
    }

    public record UserSummary(Long id, String username, String status, String role) {
        private static UserSummary from(User user) {
            return new UserSummary(user.getId(), user.getUsername(), user.getStatus(), user.getRole());
        }
    }
}
