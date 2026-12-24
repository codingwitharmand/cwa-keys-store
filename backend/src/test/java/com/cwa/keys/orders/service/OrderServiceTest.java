package com.cwa.keys.orders.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

import com.cwa.keys.orders.domain.Order;
import com.cwa.keys.orders.domain.OrderStatus;
import com.cwa.keys.orders.dto.CreateOrderRequest;
import com.cwa.keys.orders.dto.OrderResponse;
import com.cwa.keys.orders.exception.UnknownProductException;
import com.cwa.keys.orders.repository.OrderRepository;
import java.math.BigDecimal;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class OrderServiceTest {

    private final OrderRepository repository = mock(OrderRepository.class);
    private final OrderService service =
            new OrderService(repository, new ProductCatalog(), new OrderReferenceGenerator());

    @ParameterizedTest
    @CsvSource({"1, 149.00", "2, 298.00", "3, 447.00", "10, 1490.00"})
    void calculatesTotalFromServerSidePrice(int quantity, BigDecimal expectedTotal) {
        when(repository.save(any(Order.class))).thenAnswer(call -> call.getArgument(0));

        OrderResponse order = service.createOrder(request("cwa-keys-01", quantity));

        assertThat(order.unitPrice()).isEqualTo(new BigDecimal("149.00"));
        assertThat(order.totalPrice()).isEqualTo(expectedTotal);
        assertThat(order.status()).isEqualTo(OrderStatus.PENDING);
    }

    @Test
    void rejectsUnknownProductWithoutSaving() {
        assertThatThrownBy(() -> service.createOrder(request("other", 1)))
                .isInstanceOf(UnknownProductException.class);
        verifyNoInteractions(repository);
    }

    private static CreateOrderRequest request(String productId, int quantity) {
        return new CreateOrderRequest("Ada Lovelace", "ada@example.com", "1 Example Street", productId, quantity);
    }
}
