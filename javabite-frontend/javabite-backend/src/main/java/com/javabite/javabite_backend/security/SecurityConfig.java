package com.javabite.javabite_backend.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfigurationSource;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {

    private final CustomUserDetailsService userService;
    private final JwtProvider jwtProvider;
<<<<<<< HEAD
    private final CorsConfigurationSource corsConfigurationSource;

    public SecurityConfig(CustomUserDetailsService userService,
                          JwtProvider jwtProvider,
                          CorsConfigurationSource corsConfigurationSource) {
        this.userService = userService;
        this.jwtProvider = jwtProvider;
        this.corsConfigurationSource = corsConfigurationSource;
=======
    // Remove this line: private final CorsConfigurationSource corsConfigurationSource;

    public SecurityConfig(CustomUserDetailsService userService,
                          JwtProvider jwtProvider
                          // Remove this parameter: CorsConfigurationSource corsConfigurationSource
    ) {
        this.userService = userService;
        this.jwtProvider = jwtProvider;
        // Remove this line: this.corsConfigurationSource = corsConfigurationSource;
>>>>>>> dadff25c0e1735ba33d069e1d136f46403b15264
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {

        JwtAuthenticationFilter jwtFilter =
                new JwtAuthenticationFilter(jwtProvider, userService);

        http
                .csrf(csrf -> csrf.disable())
<<<<<<< HEAD
                .cors(cors -> cors.configurationSource(corsConfigurationSource))
=======
                .cors(cors -> {}) // ✅ Just enable CORS, Spring will auto-find the bean
                // Remove: .cors(cors -> cors.configurationSource(corsConfigurationSource))
>>>>>>> dadff25c0e1735ba33d069e1d136f46403b15264

                .authorizeHttpRequests(auth -> auth
                        // PUBLIC — authentication routes
                        .requestMatchers("/api/auth/**").permitAll()

<<<<<<< HEAD
=======
                        // ✅✅✅ FIX: Added specific forgot password endpoints
                        .requestMatchers("/api/auth/forgot-password").permitAll()
                        .requestMatchers("/api/auth/verify-otp").permitAll()
                        .requestMatchers("/api/auth/reset-password").permitAll()
                        .requestMatchers("/api/auth/cleanup-expired-tokens").permitAll()

>>>>>>> dadff25c0e1735ba33d069e1d136f46403b15264
                        // PUBLIC — invite validation endpoint
                        .requestMatchers("/api/auth/invite/validate").permitAll()

                        // ✅✅✅ CRITICAL FIX: Allow menu endpoints publicly
                        .requestMatchers("/api/menu/**").permitAll()
                        .requestMatchers("/menu/**").permitAll()

                        // PUBLIC — product images
                        .requestMatchers("/images/**").permitAll()

                        // PUBLIC — health check
                        .requestMatchers("/health", "/actuator/health").permitAll()

                        // ✅ Allow CUSTOMER and ADMIN to access booking endpoints
                        .requestMatchers("/booking/**").hasAnyAuthority("ROLE_CUSTOMER", "ROLE_ADMIN")

                        // ADMIN ONLY
                        .requestMatchers("/api/admin/**").hasAuthority("ROLE_ADMIN")

                        // CHEF ONLY
                        .requestMatchers("/api/chef/**").hasAuthority("ROLE_CHEF")

                        // WAITER ONLY
                        .requestMatchers("/api/waiter/**").hasAuthority("ROLE_WAITER")

                        // CUSTOMER ONLY
                        .requestMatchers("/api/orders/**").hasAuthority("ROLE_CUSTOMER")
<<<<<<< HEAD

=======
                        .requestMatchers("/api/test/**").permitAll()
>>>>>>> dadff25c0e1735ba33d069e1d136f46403b15264
                        // EVERYTHING ELSE REQUIRES AUTHENTICATION
                        .anyRequest().authenticated()
                )

                .sessionManagement(sess ->
                        sess.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                );

        http.addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config)
            throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}