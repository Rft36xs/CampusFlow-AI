package com.campusflow.backend;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Data
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String email;

    @Column(nullable = false)
    private String passwordHash;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false)
    private String role; // STUDENT, FACULTY, ADMIN

    private String department;
    private String enrollmentOrEmpId;
    private Integer semester;
    private String status = "ACTIVE";
    private LocalDateTime createdAt = LocalDateTime.now();
}
