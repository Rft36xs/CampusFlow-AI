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
    @Autowired private AuditLogRepository auditRepo;
    private void log(String auth, String msg) {
        Claims c = jwtUtil.parseToken(auth);
        AuditLog a = new AuditLog();
        a.setActorName(c != null ? c.get("fullName", String.class) : "Admin");
        a.setActorRole(c != null ? c.get("role", String.class) : "ADMIN");
        a.setAction(msg); auditRepo.save(a);
    }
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
        Notice s = noticeRepository.save(n); log(auth, "Published notice: " + s.getTitle()); return ResponseEntity.ok(s);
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
        if (noticeRepository.existsById(id)) { noticeRepository.deleteById(id); log(auth, "Deleted notice #" + id); return ResponseEntity.noContent().build(); }
        return ResponseEntity.notFound().build();
    }
}
