package com.campusflow.backend;

import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/notices")
@CrossOrigin(origins = {"https://campus-flow-ai-nine.vercel.app", "http://localhost:5173"})
public class NoticeController {
    @Autowired private NoticeRepository noticeRepository;
    @Autowired private JwtUtil jwtUtil;
    @Value("${ADMIN_PIN:1234}") private String adminPin;

    private boolean canManage(String auth, String pin) {
        Claims c = jwtUtil.parseToken(auth);
        if (c != null && List.of("ADMIN", "FACULTY").contains(c.get("role", String.class))) return true;
        return pin != null && pin.equals(adminPin);
    }

    @PostMapping("/verify-pin")
    public ResponseEntity<Map<String, Boolean>> verifyPin(@RequestBody Map<String, String> body) {
        if (adminPin.equals(body.get("pin"))) return ResponseEntity.ok(Map.of("valid", true));
        return ResponseEntity.status(401).body(Map.of("valid", false));
    }

    @GetMapping
    public List<Notice> getAllNotices() { return noticeRepository.findAll(); }

    @PostMapping
    public ResponseEntity<?> create(@RequestHeader(value = "Authorization", required = false) String auth,
                                    @RequestHeader(value = "X-Admin-Pin", required = false) String pin,
                                    @RequestBody Notice n) {
        if (!canManage(auth, pin)) return ResponseEntity.status(401).body("Unauthorized");
        return ResponseEntity.ok(noticeRepository.save(n));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@RequestHeader(value = "Authorization", required = false) String auth,
                                    @RequestHeader(value = "X-Admin-Pin", required = false) String pin,
                                    @PathVariable Long id, @RequestBody Notice u) {
        if (!canManage(auth, pin)) return ResponseEntity.status(401).body("Unauthorized");
        return noticeRepository.findById(id).map(ex -> {
            ex.setTitle(u.getTitle()); ex.setCategory(u.getCategory()); ex.setDescription(u.getDescription());
            return ResponseEntity.ok(noticeRepository.save(ex));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@RequestHeader(value = "Authorization", required = false) String auth,
                                       @RequestHeader(value = "X-Admin-Pin", required = false) String pin,
                                       @PathVariable Long id) {
        if (!canManage(auth, pin)) return ResponseEntity.status(401).build();
        if (noticeRepository.existsById(id)) { noticeRepository.deleteById(id); return ResponseEntity.noContent().build(); }
        return ResponseEntity.notFound().build();
    }
}
