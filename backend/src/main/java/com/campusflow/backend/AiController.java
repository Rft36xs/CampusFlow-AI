package com.campusflow.backend;

import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;
import java.util.*;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = {"https://campus-flow-ai-nine.vercel.app", "http://localhost:5173"})
public class AiController {
    private final java.util.concurrent.ConcurrentHashMap<String, Deque<Long>> rateMap = new java.util.concurrent.ConcurrentHashMap<>();
    private boolean allowReq(String auth) {
        Claims c = jwtUtil.parseToken(auth);
        String key = c != null ? String.valueOf(c.get("id")) : "guest";
        long now = System.currentTimeMillis();
        Deque<Long> q = rateMap.computeIfAbsent(key, k -> new ArrayDeque<>());
        synchronized (q) {
            while (!q.isEmpty() && now - q.peekFirst() > 60000) q.pollFirst();
            if (q.size() >= 8) return false;
            q.addLast(now); return true;
        }
    }
    @Value("${gemini.api.key}") private String apiKey;
    @Autowired private JwtUtil jwtUtil;
    @Autowired private SubjectRepository subjectRepo;
    @Autowired private AttendanceRepository attendanceRepo;
    @Autowired private FeeInvoiceRepository feeRepo;
    @Autowired private AssignmentRepository assignmentRepo;
    @Autowired private NoticeRepository noticeRepo;

    private String buildCampusContext(String authHeader) {
        Claims c = jwtUtil.parseToken(authHeader);
        if (c == null) return "User is not logged in. Answer general academic questions.";
        Long userId = c.get("id", Number.class).longValue();
        String name = c.get("fullName", String.class);
        String role = c.get("role", String.class);
        StringBuilder sb = new StringBuilder();
        sb.append("Logged-in User: ").append(name).append(" (Role: ").append(role).append(")\n");

        if ("STUDENT".equals(role)) {
            List<AttendanceRecord> allAtt = attendanceRepo.findByStudentId(userId);
            sb.append("Attendance Summary:\n");
            for (Subject s : subjectRepo.findAll()) {
                long tot = allAtt.stream().filter(a -> a.getSubjectId().equals(s.getId())).count();
                long pres = allAtt.stream().filter(a -> a.getSubjectId().equals(s.getId()) && a.isPresent()).count();
                int pct = tot == 0 ? 0 : (int) Math.round((pres * 100.0) / tot);
                sb.append("- ").append(s.getCode()).append(" ").append(s.getName()).append(": ").append(pres).append("/").append(tot).append(" (").append(pct).append("%)\n");
            }
            sb.append("Fee Invoices:\n");
            for (FeeInvoice f : feeRepo.findByStudentId(userId)) {
                sb.append("- ").append(f.getTitle()).append(": Rs.").append(f.getAmount()).append(" [").append(f.getStatus()).append("]\n");
            }
        }
        sb.append("Pending Assignments:\n");
        assignmentRepo.findAll().stream().filter(a -> !a.isCompleted()).forEach(a ->
            sb.append("- ").append(a.getSubject()).append(": ").append(a.getTaskTitle()).append(" (Due: ").append(a.getDueDate()).append(")\n")
        );
        sb.append("Recent Campus Notices:\n");
        noticeRepo.findAll().stream().limit(5).forEach(n ->
            sb.append("- [").append(n.getCategory()).append("] ").append(n.getTitle()).append(": ").append(n.getDescription()).append("\n")
        );
        return sb.toString();
    }

    @PostMapping("/ask")
    public ResponseEntity<Map<String, String>> askAi(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestBody Map<String, String> payload) {
        if (!allowReq(authHeader)) return ResponseEntity.status(429).body(Map.of("reply", "⏳ Rate limit reached: Max 8 AI queries per minute. Please wait a moment."));
        String prompt = payload.get("prompt");
        String context = buildCampusContext(authHeader);
        String host = "generativelanguage" + ".googleapis" + ".com";
        String path = "/v1beta/models/gemini-3.5-flash-lite:generateContent?key=";
        String url = "https://" + host + path + apiKey;

        String fullPrompt = "You are CampusFlow AI, a smart campus study & helpdesk assistant. "
                + "Use the following live database context if the user asks about their attendance, fees, assignments, or campus notices; "
                + "otherwise answer their academic question clearly and concisely.\n\n"
                + "--- LIVE CAMPUS CONTEXT ---\n" + context
                + "--- USER QUESTION ---\n" + prompt;

        RestTemplate restTemplate = new RestTemplate();
        Map<String, Object> part = Map.of("text", fullPrompt);
        Map<String, Object> content = Map.of("parts", List.of(part));
        Map<String, Object> requestBody = Map.of("contents", List.of(content));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(requestBody, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
            List<Map<String, Object>> candidates = (List<Map<String, Object>>) response.getBody().get("candidates");
            Map<String, Object> contentMap = (Map<String, Object>) candidates.get(0).get("content");
            List<Map<String, Object>> parts = (List<Map<String, Object>>) contentMap.get("parts");
            String aiReply = (String) parts.get(0).get("text");
            return ResponseEntity.ok(Map.of("reply", aiReply));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("reply", "AI service error: " + e.getMessage()));
        }
    }
}
