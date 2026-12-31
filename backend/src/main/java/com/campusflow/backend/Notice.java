package com.campusflow.backend;
import jakarta.persistence.*;
import lombok.Data;
@Entity @Data public class Notice { @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id; private String title, description, category; }
