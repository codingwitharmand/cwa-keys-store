package com.cwa.keys.orders.controller;

import com.cwa.keys.orders.dto.CreateOrderRequest;
import com.cwa.keys.orders.dto.OrderResponse;
import com.cwa.keys.orders.service.OrderService;
import jakarta.validation.Valid;
import java.net.URI;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping
    public ResponseEntity<OrderResponse> createOrder(@Valid @RequestBody CreateOrderRequest request) {
        OrderResponse order = orderService.createOrder(request);
        return ResponseEntity.created(URI.create("/api/orders/" + order.reference())).body(order);
    }

    @GetMapping("/{reference}")
    public OrderResponse getOrder(@PathVariable String reference) {
        return orderService.getOrder(reference);
    }
}
