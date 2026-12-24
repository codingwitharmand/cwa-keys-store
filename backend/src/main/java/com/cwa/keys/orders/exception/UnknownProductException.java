package com.cwa.keys.orders.exception;

public class UnknownProductException extends RuntimeException {

    public UnknownProductException() {
        super("Unknown product");
    }
}
