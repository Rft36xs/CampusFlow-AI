package com.campusflow.backend;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notices")
@CrossOrigin(origins = "*")
public class NoticeController {

    @Autowired
    private NoticeRepository noticeRepository;

    @Value("${ADMIN_PIN:1234}")
    private String adminPin;

    private boolean isValidPin(String providedPin) {
        return providedPin != null && providedPin.equals(adminPin);
    }

    @PostMapping("/verify-pin")
    public ResponseEntity<Map<String, Boolean>> verifyPin(@RequestBody Map<String, String> body) {
        String pin = body.get("pin");
        if (isValidPin(pin)) {
            return ResponseEntity.ok(Map.of("valid", true));
        }
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("valid", false));
    }

    @GetMapping
    public List<Notice> getAllNotices() {
        return noticeRepository.findAll();
    }

    @PostMapping
    public ResponseEntity<?> createNotice(
            @RequestHeader(value = "X-Admin-Pin", required = false) String pin,
            @RequestBody Notice notice) {
        if (!isValidPin(pin)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid Admin PIN");
        }
        return ResponseEntity.ok(noticeRepository.save(notice));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateNotice(
            @RequestHeader(value = "X-Admin-Pin", required = false) String pin,
            @PathVariable Long id,
            @RequestBody Notice updatedNotice) {
        if (!isValidPin(pin)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid Admin PIN");
        }
        return noticeRepository.findById(id).map(existing -> {
            existing.setTitle(updatedNotice.getTitle());
            existing.setCategory(updatedNotice.getCategory());
            existing.setDescription(updatedNotice.getDescription());
            return ResponseEntity.ok(noticeRepository.save(existing));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNotice(
            @RequestHeader(value = "X-Admin-Pin", required = false) String pin,
            @PathVariable Long id) {
        if (!isValidPin(pin)) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        if (noticeRepository.existsById(id)) {
            noticeRepository.deleteById(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
