package com.cwa.keys.orders.service;

import com.cwa.keys.orders.exception.UnknownProductException;
import java.math.BigDecimal;
import java.util.Map;
import org.springframework.stereotype.Component;

/** Authoritative list of sellable products and their unit prices in EUR. */
@Component
public class ProductCatalog {

    private static final Map<String, BigDecimal> UNIT_PRICES =
            Map.of("cwa-keys-01", new BigDecimal("149.00"));

    public BigDecimal unitPriceOf(String productId) {
        BigDecimal price = UNIT_PRICES.get(productId);
        if (price == null) {
            throw new UnknownProductException();
        }
        return price;
    }
}
