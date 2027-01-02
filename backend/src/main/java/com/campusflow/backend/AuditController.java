package com.campusflow.backend;
import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/audit")
@CrossOrigin(origins = {"https://campus-flow-ai-nine.vercel.app", "http://localhost:5173"})
public class AuditController {
    @Autowired private AuditLogRepository repo;
    @Autowired private JwtUtil jwtUtil;
    @GetMapping
    public ResponseEntity<?> list(@RequestHeader(value = "Authorization", required = false) String auth) {
        Claims c = jwtUtil.parseToken(auth);
        if (c == null || !"ADMIN".equals(c.get("role", String.class))) return ResponseEntity.status(403).build();
        return ResponseEntity.ok(repo.findTop30ByOrderByCreatedAtDesc());
    }
}
