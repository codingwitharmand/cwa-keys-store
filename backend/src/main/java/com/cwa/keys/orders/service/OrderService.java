package com.cwa.keys.orders.service;

import com.cwa.keys.orders.domain.Order;
import com.cwa.keys.orders.dto.CreateOrderRequest;
import com.cwa.keys.orders.dto.OrderResponse;
import com.cwa.keys.orders.exception.OrderNotFoundException;
import com.cwa.keys.orders.repository.OrderRepository;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductCatalog productCatalog;
    private final OrderReferenceGenerator referenceGenerator;

    public OrderService(OrderRepository orderRepository, ProductCatalog productCatalog,
                        OrderReferenceGenerator referenceGenerator) {
        this.orderRepository = orderRepository;
        this.productCatalog = productCatalog;
        this.referenceGenerator = referenceGenerator;
    }

    @Transactional
    public OrderResponse createOrder(CreateOrderRequest request) {
        BigDecimal unitPrice = productCatalog.unitPriceOf(request.productId());
        Order order = new Order(
                referenceGenerator.generate(),
                request.customerName().strip(),
                request.email().strip(),
                request.deliveryAddress().strip(),
                request.productId(),
                request.quantity(),
                unitPrice,
                // The database keeps microseconds: truncate so POST and GET return the same value
                Instant.now().truncatedTo(ChronoUnit.MICROS));
        return OrderResponse.from(orderRepository.save(order));
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrder(String reference) {
        return orderRepository.findByReference(reference)
                .map(OrderResponse::from)
                .orElseThrow(OrderNotFoundException::new);
    }
}
