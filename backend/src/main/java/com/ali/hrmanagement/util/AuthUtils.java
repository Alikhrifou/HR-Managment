package com.ali.hrmanagement.util;

import com.ali.hrmanagement.repository.UserRepository;
import org.springframework.security.core.Authentication;

public class AuthUtils {

    private AuthUtils() {}

    public static Long resolveUserId(Authentication authentication, UserRepository userRepository) {
        String email = authentication.getName();
        return userRepository.findByEmail(email).map(u -> u.getId()).orElse(null);
    }
}
