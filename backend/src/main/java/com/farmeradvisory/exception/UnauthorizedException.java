package com.farmeradvisory.exception;

// ─── 401 ─────────────────────────────────────────────────────────────────────
public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException(String message) { super(message); }
}