package com.campusflow.backend;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;
@Entity @Data
public class AuditLog {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String actorName;
    private String actorRole;
    private String action;
    private LocalDateTime createdAt = LocalDateTime.now();
}
