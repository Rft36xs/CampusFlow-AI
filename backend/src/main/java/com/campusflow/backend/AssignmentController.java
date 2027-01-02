package com.campusflow.backend;
import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/assignments") @CrossOrigin(origins = {"https://campus-flow-ai-nine.vercel.app", "http://localhost:5173"})
public class AssignmentController {
    @Autowired private AssignmentRepository repo;
    @Autowired private JwtUtil jwtUtil;
    private Long uid(String auth) {
        Claims c = jwtUtil.parseToken(auth);
        return c == null ? null : c.get("id", Number.class).longValue();
    }
    @GetMapping public ResponseEntity<?> getAll(@RequestHeader(value = "Authorization", required = false) String auth) {
        Long id = uid(auth); if (id == null) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(repo.findByUserId(id));
    }
    @PostMapping public ResponseEntity<?> create(@RequestHeader(value = "Authorization", required = false) String auth, @RequestBody Assignment a) {
        Long id = uid(auth); if (id == null) return ResponseEntity.status(401).build();
        a.setUserId(id); return ResponseEntity.ok(repo.save(a));
    }
    @PutMapping("/{id}/toggle") public ResponseEntity<?> toggle(@RequestHeader(value = "Authorization", required = false) String auth, @PathVariable Long id) {
        Long u = uid(auth); if (u == null) return ResponseEntity.status(401).build();
        return repo.findById(id).filter(a -> u.equals(a.getUserId())).map(a -> { a.setCompleted(!a.isCompleted()); return ResponseEntity.ok(repo.save(a)); }).orElse(ResponseEntity.status(403).build());
    }
    @DeleteMapping("/{id}") public ResponseEntity<?> delete(@RequestHeader(value = "Authorization", required = false) String auth, @PathVariable Long id) {
        Long u = uid(auth); if (u == null) return ResponseEntity.status(401).build();
        return repo.findById(id).filter(a -> u.equals(a.getUserId())).map(a -> { repo.delete(a); return ResponseEntity.noContent().build(); }).orElse(ResponseEntity.status(403).build());
    }
}
