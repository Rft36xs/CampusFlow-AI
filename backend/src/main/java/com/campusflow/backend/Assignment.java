package com.campusflow.backend;
import jakarta.persistence.*;
import lombok.Data;
@Entity @Data
public class Assignment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long userId;
    private String subject;
    private String taskTitle;
    private String dueDate;
    private boolean completed = false;
}
