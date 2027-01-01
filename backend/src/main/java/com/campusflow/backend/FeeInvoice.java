package com.campusflow.backend;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "fee_invoices")
@Data
public class FeeInvoice {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long studentId;

    private String studentName;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false)
    private Double amount;

    private String dueDate;

    @Column(nullable = false)
    private String status = "PENDING"; // PENDING, PAID

    private String paidDate;
}
