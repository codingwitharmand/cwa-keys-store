package com.cwa.keys.orders.service;

import java.security.SecureRandom;
import java.util.HexFormat;
import java.util.Locale;
import org.springframework.stereotype.Component;

/** Generates public references from 128 random bits, so they cannot be guessed or enumerated. */
@Component
public class OrderReferenceGenerator {

    private static final int RANDOM_BYTES = 16;

    private final SecureRandom random = new SecureRandom();

    public String generate() {
        byte[] bytes = new byte[RANDOM_BYTES];
        random.nextBytes(bytes);
        return "CWA-" + HexFormat.of().formatHex(bytes).toUpperCase(Locale.ROOT);
    }
}
