package com.campusflow.backend;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController @RequestMapping("/api")
@CrossOrigin(origins = {"https://campus-flow-ai-nine.vercel.app", "http://localhost:5173"})
public class HealthController {
    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "OPERATIONAL", "service", "CampusFlow AI Core");
    }
}
