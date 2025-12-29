package com.luxeattire.backend.security;

import com.luxeattire.backend.entity.User;
import com.luxeattire.backend.repository.UserRepository;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.util.Optional;
import java.util.UUID;

@Component
public class OAuth2LoginSuccessHandler implements AuthenticationSuccessHandler {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private JwtUtils jwtUtils;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response,
            Authentication authentication) throws IOException, ServletException {
        OAuth2User oAuth2User = (OAuth2User) authentication.getPrincipal();
        String email = oAuth2User.getAttribute("email");
        String name = oAuth2User.getAttribute("name");

        User user;
        Optional<User> userOptional = userRepository.findByEmail(email);

        if (userOptional.isPresent()) {
            user = userOptional.get();
        } else {
            // Create new user
            user = new User();
            user.setEmail(email);
            user.setFullName(name);
            user.setRole("USER");
            user.setPassword(UUID.randomUUID().toString()); // Random password for social login
            userRepository.save(user);
        }

        // Generate custom JWT using our existing logic.
        // Note: modify JwtUtils if it expects UserDetails specifically, or wrapper
        // needed.
        // For simplicity, we might need a custom method in JwtUtils or mock
        // UserDetails.

        // Since JwtUtils expects Authentication object usually populated with
        // UserDetails,
        // let's manually build the token string or overload generateJwtToken.
        // Or simpler: Manually create a token here using the same secret.
        // WAIT: Best practice is to reuse JwtUtils.
        // Let's create a UserDetailsImpl-like object or just overload generateJwtToken
        // in JwtUtils?
        // Actually, we can just adapt the Principal.

        // Let's rely on JwtUtils taking just username for now, or adapt it.
        // Current JwtUtils takes Authentication and casts principal to UserDetails.
        // OAuth2 principal is OAuth2User. This will throw ClassCastException.

        // FIX: I will overload generateJwtToken in JwtUtils to take a username string
        // directly.
        // But for now, let's assume we update JwtUtils.

        // Temporary Hack: Just use the same signing logic here or update JwtUtils next.
        // I will chose to update JwtUtils to support "generateTokenFromUsername".
        String token = jwtUtils.generateTokenFromUsername(email);

        response.sendRedirect("http://localhost:8080/login.html?social_token=" + token);
    }
}
