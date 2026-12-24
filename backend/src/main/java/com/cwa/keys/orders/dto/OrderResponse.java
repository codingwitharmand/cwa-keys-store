package com.cwa.keys.orders.dto;

import com.cwa.keys.orders.domain.Order;
import com.cwa.keys.orders.domain.OrderStatus;
import java.math.BigDecimal;
import java.time.Instant;

/** Order confirmation. Deliberately excludes the customer's name, email and address. */
public record OrderResponse(
        String reference,
        String productId,
        int quantity,
        BigDecimal unitPrice,
        BigDecimal totalPrice,
        String currency,
        OrderStatus status,
        Instant createdAt) {

    private static final String CURRENCY = "EUR";

    public static OrderResponse from(Order order) {
        return new OrderResponse(
                order.getReference(),
                order.getProductId(),
                order.getQuantity(),
                order.getUnitPrice(),
                order.getTotalPrice(),
                CURRENCY,
                order.getStatus(),
                order.getCreatedAt());
    }
}
