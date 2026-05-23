package com.javabite.javabite_backend.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
<<<<<<< HEAD
import org.springframework.web.servlet.config.annotation.*;

// ... (existing imports and class definition)
=======
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
>>>>>>> dadff25c0e1735ba33d069e1d136f46403b15264

@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void addCorsMappings(CorsRegistry registry) {
<<<<<<< HEAD
        // ... (Your existing CORS code)
        registry.addMapping("/**")
                .allowedOrigins("http://localhost:5173")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
=======
        registry.addMapping("/**")
                .allowedOrigins(
                        "http://localhost:5174",  // Your React frontend
                        "http://localhost:5173",
                        "http://localhost:3000"
                )
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH")
>>>>>>> dadff25c0e1735ba33d069e1d136f46403b15264
                .allowedHeaders("*")
                .allowCredentials(true)
                .maxAge(3600);
    }

<<<<<<< HEAD
    // ⭐ NEW METHOD: Add this to serve local images
    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Maps requests starting with /images/** to the 'images' folder in the project root.
        // This MUST match the path used in ImageStorageService (which returns baseURL + "/images/" + filename)
        registry.addResourceHandler("/images/**")
                .addResourceLocations("file:./images/");
=======
    // Also add this bean for Spring Security
    @Bean
    public org.springframework.web.cors.CorsConfigurationSource corsConfigurationSource() {
        org.springframework.web.cors.CorsConfiguration configuration = new org.springframework.web.cors.CorsConfiguration();
        configuration.setAllowedOrigins(java.util.Arrays.asList(
                "http://localhost:5174",
                "http://localhost:5173",
                "http://localhost:3000"
        ));
        configuration.setAllowedMethods(java.util.Arrays.asList(
                "GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"
        ));
        configuration.setAllowedHeaders(java.util.Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        org.springframework.web.cors.UrlBasedCorsConfigurationSource source =
                new org.springframework.web.cors.UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
>>>>>>> dadff25c0e1735ba33d069e1d136f46403b15264
    }
}