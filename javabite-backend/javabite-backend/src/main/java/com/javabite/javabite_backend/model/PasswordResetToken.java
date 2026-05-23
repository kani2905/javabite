package com.javabite.javabite_backend.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;
import java.time.Instant;

@Document(collection = "password_reset_tokens")
public class PasswordResetToken {
    @Id
    private String id;

    @Indexed(unique = true)
    private String token;

    private String email;
    private Instant expiresAt;
    private boolean used;
    private Instant createdAt;

    // Getters
    public String getId() { return id; }
    public String getToken() { return token; }
    public String getEmail() { return email; }
    public Instant getExpiresAt() { return expiresAt; }
    public boolean isUsed() { return used; }
    public Instant getCreatedAt() { return createdAt; }

    // Setters
    public void setId(String id) { this.id = id; }
    public void setToken(String token) { this.token = token; }
    public void setEmail(String email) { this.email = email; }
    public void setExpiresAt(Instant expiresAt) { this.expiresAt = expiresAt; }
    public void setUsed(boolean used) { this.used = used; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    // MongoDB lifecycle methods
    public void onCreate() {
        createdAt = Instant.now();
    }
}