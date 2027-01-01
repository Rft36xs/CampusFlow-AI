package com.campusflow.backend;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Component
public class JwtUtil {
    @Value("${JWT_SECRET:CampusFlowSuperSecretKeyForJwtAuthentication2027!}")
    private String secret;
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    private SecretKey getKey() {
        return Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
    }
    public String hashPassword(String raw) { return encoder.encode(raw); }
    public boolean matches(String raw, String hashed) { return encoder.matches(raw, hashed); }

    public String generateToken(User u) {
        return Jwts.builder().subject(u.getEmail()).claim("id", u.getId())
            .claim("role", u.getRole()).claim("fullName", u.getFullName())
            .issuedAt(new Date()).expiration(new Date(System.currentTimeMillis() + 604800000L))
            .signWith(getKey()).compact();
    }

    public Claims parseToken(String authHeader) {
        if (authHeader == null || !authHeader.startsWith("Bearer ")) return null;
        try {
            return Jwts.parser().verifyWith(getKey()).build()
                .parseSignedClaims(authHeader.substring(7)).getPayload();
        } catch (Exception e) { return null; }
    }
}
