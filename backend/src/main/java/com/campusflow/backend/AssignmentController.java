package com.campusflow.backend;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/assignments")
@CrossOrigin(origins = "*")
public class AssignmentController {
    @Autowired private AssignmentRepository repo;
    @GetMapping public List<Assignment> getAll() { return repo.findAll(); }
    @PostMapping public Assignment create(@RequestBody Assignment a) { return repo.save(a); }
    @PutMapping("/{id}/toggle") public ResponseEntity<Assignment> toggle(@PathVariable Long id) {
        return repo.findById(id).map(a -> { a.setCompleted(!a.isCompleted()); return ResponseEntity.ok(repo.save(a)); }).orElse(ResponseEntity.notFound().build());
    }
    @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (repo.existsById(id)) { repo.deleteById(id); return ResponseEntity.noContent().build(); }
        return ResponseEntity.notFound().build();
    }
}
