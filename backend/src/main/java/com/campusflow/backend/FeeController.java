package com.campusflow.backend;

import io.jsonwebtoken.Claims;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/api/fees")
@CrossOrigin(origins = {"https://campus-flow-ai-nine.vercel.app", "http://localhost:5173"})
public class FeeController {
    @Autowired private FeeInvoiceRepository feeRepo;
    @Autowired private UserRepository userRepo;
    @Autowired private JwtUtil jwtUtil;

    @PostConstruct
    public void seedSampleFees() {
        userRepo.findByEmail("student@campus.edu").ifPresent(st -> {
            if (feeRepo.findByStudentId(st.getId()).isEmpty()) {
                FeeInvoice f1 = new FeeInvoice();
                f1.setStudentId(st.getId()); f1.setStudentName(st.getFullName());
                f1.setTitle("Semester 4 Tuition Fee"); f1.setAmount(25000.0);
                f1.setDueDate("2026-12-15"); f1.setStatus("PAID"); f1.setPaidDate("2026-12-10");
                feeRepo.save(f1);

                FeeInvoice f2 = new FeeInvoice();
                f2.setStudentId(st.getId()); f2.setStudentName(st.getFullName());
                f2.setTitle("Exam & Computer Lab Fee"); f2.setAmount(3500.0);
                f2.setDueDate("2027-01-15"); f2.setStatus("PENDING");
                feeRepo.save(f2);
            }
        });
    }

    @GetMapping
    public ResponseEntity<?> allFees(@RequestHeader(value = "Authorization", required = false) String auth) {
        Claims c = jwtUtil.parseToken(auth);
        if (c == null || !"ADMIN".equals(c.get("role", String.class))) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(feeRepo.findAll());
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<?> studentFees(@RequestHeader(value = "Authorization", required = false) String auth, @PathVariable Long studentId) {
        Claims c = jwtUtil.parseToken(auth);
        if (c == null) return ResponseEntity.status(401).build();
        boolean admin = "ADMIN".equals(c.get("role", String.class));
        Long uid = c.get("id", Number.class).longValue();
        if (!admin && !uid.equals(studentId)) return ResponseEntity.status(403).build();
        return ResponseEntity.ok(feeRepo.findByStudentId(studentId));
    }

    @PostMapping
    public ResponseEntity<?> createInvoice(@RequestHeader(value = "Authorization", required = false) String auth, @RequestBody FeeInvoice inv) {
        Claims c = jwtUtil.parseToken(auth);
        if (c == null || !"ADMIN".equals(c.get("role", String.class))) return ResponseEntity.status(401).build();
        userRepo.findById(inv.getStudentId()).ifPresent(u -> inv.setStudentName(u.getFullName()));
        inv.setStatus("PENDING");
        return ResponseEntity.ok(feeRepo.save(inv));
    }

    @PutMapping("/{id}/pay")
    public ResponseEntity<?> markPaid(@RequestHeader(value = "Authorization", required = false) String auth, @PathVariable Long id) {
        Claims c = jwtUtil.parseToken(auth);
        if (c == null || !"ADMIN".equals(c.get("role", String.class))) return ResponseEntity.status(401).build();
        return feeRepo.findById(id).map(inv -> {
            inv.setStatus("PAID");
            inv.setPaidDate(LocalDate.now().toString());
            return ResponseEntity.ok(feeRepo.save(inv));
        }).orElse(ResponseEntity.notFound().build());
    }
}
