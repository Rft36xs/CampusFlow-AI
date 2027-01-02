package com.campusflow.backend;

import io.jsonwebtoken.Claims;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {"https://campus-flow-ai-nine.vercel.app", "http://localhost:5173"})
public class AuthController {
    @Autowired private UserRepository userRepo;
    @Autowired private JwtUtil jwtUtil;

    @PostConstruct
    public void seedUsers() {
        seed("student@campus.edu", "student123", "Aarav Sharma", "STUDENT", "Computer Science", "CS2027001", 4);
        seed("faculty@campus.edu", "faculty123", "Dr. Priya Verma", "FACULTY", "Computer Science", "FAC-104", null);
        seed("admin@campus.edu", "admin123", "Campus Admin", "ADMIN", "Administration", "ADM-001", null);
    }

    private void seed(String e, String p, String n, String r, String d, String c, Integer s) {
        if (userRepo.findByEmail(e).isEmpty()) {
            User u = new User(); u.setEmail(e); u.setPasswordHash(jwtUtil.hashPassword(p));
            u.setFullName(n); u.setRole(r); u.setDepartment(d); u.setEnrollmentOrEmpId(c); u.setSemester(s);
            userRepo.save(u);
        }
    }

    private Map<String, Object> dto(User u) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", u.getId()); m.put("email", u.getEmail()); m.put("fullName", u.getFullName());
        m.put("role", u.getRole()); m.put("department", u.getDepartment());
        m.put("enrollmentOrEmpId", u.getEnrollmentOrEmpId()); m.put("semester", u.getSemester());
        return m;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> b) {
        String email = b.getOrDefault("email", "").trim().toLowerCase();
        Optional<User> opt = userRepo.findByEmail(email);
        if (opt.isEmpty() || !jwtUtil.matches(b.getOrDefault("password", ""), opt.get().getPasswordHash()))
            return ResponseEntity.status(401).body(Map.of("error", "Invalid email or password"));
        return ResponseEntity.ok(Map.of("token", jwtUtil.generateToken(opt.get()), "user", dto(opt.get())));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, Object> b) {
        String email = String.valueOf(b.getOrDefault("email", "")).trim().toLowerCase();
        String pass = String.valueOf(b.getOrDefault("password", ""));
        String name = String.valueOf(b.getOrDefault("fullName", "")).trim();
        String role = String.valueOf(b.getOrDefault("role", "STUDENT")).toUpperCase();
        if (email.isEmpty() || pass.length() < 6 || name.isEmpty())
            return ResponseEntity.badRequest().body(Map.of("error", "Fill all fields (min 6-char password)"));
        role = "STUDENT";
        if (userRepo.findByEmail(email).isPresent())
            return ResponseEntity.status(409).body(Map.of("error", "Email already exists"));
        User u = new User(); u.setEmail(email); u.setPasswordHash(jwtUtil.hashPassword(pass));
        u.setFullName(name); u.setRole(role); u.setDepartment(String.valueOf(b.getOrDefault("department", "CS")));
        u.setEnrollmentOrEmpId(String.valueOf(b.getOrDefault("enrollmentOrEmpId", "")));
        userRepo.save(u);
        return ResponseEntity.ok(Map.of("token", jwtUtil.generateToken(u), "user", dto(u)));
    }

    @GetMapping("/users")
    public ResponseEntity<?> users(@RequestHeader(value = "Authorization", required = false) String auth) {
        Claims c = jwtUtil.parseToken(auth);
        if (c == null || !"ADMIN".equals(c.get("role", String.class))) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(userRepo.findAll().stream().map(this::dto).toList());
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> changePass(@RequestHeader(value = "Authorization", required = false) String auth, @RequestBody Map<String, String> b) {
        Claims c = jwtUtil.parseToken(auth);
        if (c == null) return ResponseEntity.status(401).body(Map.of("error", "Unauthorized"));
        String oldP = b.getOrDefault("oldPassword", ""), newP = b.getOrDefault("newPassword", "");
        if (newP.length() < 6) return ResponseEntity.badRequest().body(Map.of("error", "Min 6 chars required"));
        var opt = userRepo.findById(c.get("id", Number.class).longValue());
        if (opt.isEmpty() || !jwtUtil.matches(oldP, opt.get().getPasswordHash()))
            return ResponseEntity.status(400).body(Map.of("error", "Current password incorrect"));
        User u = opt.get(); u.setPasswordHash(jwtUtil.hashPassword(newP)); userRepo.save(u);
        return ResponseEntity.ok(Map.of("message", "Password updated successfully"));
    }

}