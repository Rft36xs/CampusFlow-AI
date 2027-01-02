package com.campusflow.backend;

import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/contact")
@CrossOrigin(origins = {"https://campus-flow-ai-nine.vercel.app", "http://localhost:5173"})
public class ContactController {
    @Autowired private ContactRepository contactRepo;
    @Autowired private JwtUtil jwtUtil;

    @PostMapping
    public ResponseEntity<?> submit(@RequestBody ContactMessage msg) {
        if (msg.getName() == null || msg.getEmail() == null || msg.getMessage() == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "All fields required"));
        }
        return ResponseEntity.ok(contactRepo.save(msg));
    }

    @GetMapping
    public ResponseEntity<?> list(@RequestHeader(value = "Authorization", required = false) String auth) {
        Claims c = jwtUtil.parseToken(auth);
        if (c == null || !"ADMIN".equals(c.get("role", String.class))) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(contactRepo.findAllByOrderByIdDesc());
    }

    @PutMapping("/{id}/resolve")
    public ResponseEntity<?> resolve(@RequestHeader(value = "Authorization", required = false) String auth, @PathVariable Long id) {
        Claims c = jwtUtil.parseToken(auth);
        if (c == null || !"ADMIN".equals(c.get("role", String.class))) return ResponseEntity.status(401).build();
        return contactRepo.findById(id).map(m -> {
            m.setStatus("RESOLVED");
            return ResponseEntity.ok(contactRepo.save(m));
        }).orElse(ResponseEntity.notFound().build());
    }
}
