package com.javabite.javabite_backend.repository;

import com.javabite.javabite_backend.model.PasswordResetToken;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Query;
import java.time.Instant;
import java.util.Optional;

public interface PasswordResetTokenRepository extends MongoRepository<PasswordResetToken, String> {
    Optional<PasswordResetToken> findByToken(String token);
    Optional<PasswordResetToken> findByEmail(String email);

    @Query("{ 'email': ?0 }")
    void deleteByEmail(String email);

    @Query("{ 'expiresAt': { $lt: ?0 } }")
    void deleteByExpiresAtBefore(Instant now);
}