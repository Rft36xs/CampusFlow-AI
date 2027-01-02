package com.campusflow.backend;

import io.jsonwebtoken.Claims;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/attendance")
@CrossOrigin(origins = {"https://campus-flow-ai-nine.vercel.app", "http://localhost:5173"})
public class AttendanceController {
    @Autowired private SubjectRepository subjectRepo;
    @Autowired private AttendanceRepository attendanceRepo;
    @Autowired private UserRepository userRepo;
    @Autowired private JwtUtil jwtUtil;

    @PostConstruct
    public void seedSubjects() {
        addSub("CS301", "Database Management Systems", "Computer Science");
        addSub("CS302", "Operating Systems", "Computer Science");
        addSub("CS303", "Object-Oriented Programming", "Computer Science");
    }

    private void addSub(String c, String n, String d) {
        if (subjectRepo.findByCode(c).isEmpty()) {
            Subject s = new Subject(); s.setCode(c); s.setName(n); s.setDepartment(d);
            subjectRepo.save(s);
        }
    }

    @GetMapping("/subjects")
    public List<Subject> getSubjects() { return subjectRepo.findAll(); }

    @PostMapping("/subjects")
    public ResponseEntity<?> createSubject(@RequestHeader(value = "Authorization", required = false) String auth, @RequestBody Subject s) {
        Claims c = jwtUtil.parseToken(auth);
        if (c == null || !"ADMIN".equals(c.get("role", String.class))) return ResponseEntity.status(401).build();
        return ResponseEntity.ok(subjectRepo.save(s));
    }

    @GetMapping("/students")
    public ResponseEntity<?> getStudents(@RequestHeader(value = "Authorization", required = false) String auth) {
        Claims c = jwtUtil.parseToken(auth);
        if (c == null || !List.of("FACULTY", "ADMIN").contains(c.get("role", String.class))) return ResponseEntity.status(401).build();
        List<Map<String, Object>> list = new ArrayList<>();
        for (User u : userRepo.findByRole("STUDENT")) {
            list.add(Map.of("id", u.getId(), "fullName", u.getFullName(), "enrollmentOrEmpId", u.getEnrollmentOrEmpId() == null ? "" : u.getEnrollmentOrEmpId()));
        }
        return ResponseEntity.ok(list);
    }

    @PostMapping("/mark")
    public ResponseEntity<?> markAttendance(@RequestHeader(value = "Authorization", required = false) String auth, @RequestBody Map<String, Object> body) {
        Claims c = jwtUtil.parseToken(auth);
        if (c == null || !List.of("FACULTY", "ADMIN").contains(c.get("role", String.class))) return ResponseEntity.status(401).build();
        Long subjectId = Long.valueOf(body.get("subjectId").toString());
        String date = body.get("date").toString();
        List<Map<String, Object>> records = (List<Map<String, Object>>) body.get("records");
        for (Map<String, Object> r : records) {
            Long studentId = Long.valueOf(r.get("studentId").toString());
            boolean present = Boolean.parseBoolean(r.get("present").toString());
            AttendanceRecord ar = attendanceRepo.findBySubjectIdAndStudentIdAndDate(subjectId, studentId, date).orElse(new AttendanceRecord());
            ar.setSubjectId(subjectId); ar.setStudentId(studentId); ar.setDate(date); ar.setPresent(present);
            attendanceRepo.save(ar);
        }
        return ResponseEntity.ok(Map.of("saved", true));
    }

    @GetMapping("/student/{studentId}")
    public List<Map<String, Object>> studentSummary(@PathVariable Long studentId) {
        List<AttendanceRecord> all = attendanceRepo.findByStudentId(studentId);
        List<Map<String, Object>> res = new ArrayList<>();
        for (Subject s : subjectRepo.findAll()) {
            long total = all.stream().filter(a -> a.getSubjectId().equals(s.getId())).count();
            long present = all.stream().filter(a -> a.getSubjectId().equals(s.getId()) && a.isPresent()).count();
            int pct = total == 0 ? 0 : (int) Math.round((present * 100.0) / total);
            res.add(Map.of("subjectId", s.getId(), "code", s.getCode(), "name", s.getName(), "total", total, "present", present, "percentage", pct));
        }
        return res;
    }
}
