package com.campusflow.backend;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FeeInvoiceRepository extends JpaRepository<FeeInvoice, Long> {
    List<FeeInvoice> findByStudentId(Long studentId);
}
