package com.cwa.keys.orders.domain;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "customer_orders") // ORDER is a reserved SQL keyword
public class Order {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, updatable = false, length = 40)
    private String reference;

    @Column(nullable = false, length = 100)
    private String customerName;

    @Column(nullable = false, length = 254)
    private String email;

    @Column(nullable = false, length = 500)
    private String deliveryAddress;

    @Column(nullable = false, length = 50)
    private String productId;

    @Column(nullable = false)
    private int quantity;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal unitPrice;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal totalPrice;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private OrderStatus status;

    @Column(nullable = false, updatable = false)
    private Instant createdAt;

    protected Order() {
        // Required by JPA
    }

    /** Creates a PENDING order; the total is always derived from the unit price and quantity. */
    public Order(String reference, String customerName, String email, String deliveryAddress,
                 String productId, int quantity, BigDecimal unitPrice, Instant createdAt) {
        this.reference = reference;
        this.customerName = customerName;
        this.email = email;
        this.deliveryAddress = deliveryAddress;
        this.productId = productId;
        this.quantity = quantity;
        this.unitPrice = unitPrice;
        this.totalPrice = unitPrice.multiply(BigDecimal.valueOf(quantity));
        this.status = OrderStatus.PENDING;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }

    public String getReference() { return reference; }

    public String getCustomerName() { return customerName; }

    public String getEmail() { return email; }

    public String getDeliveryAddress() { return deliveryAddress; }

    public String getProductId() { return productId; }

    public int getQuantity() { return quantity; }

    public BigDecimal getUnitPrice() { return unitPrice; }

    public BigDecimal getTotalPrice() { return totalPrice; }

    public OrderStatus getStatus() { return status; }

    public Instant getCreatedAt() { return createdAt; }
}
