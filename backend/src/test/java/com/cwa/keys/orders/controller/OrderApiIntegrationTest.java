package com.cwa.keys.orders.controller;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.matchesPattern;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.cwa.keys.orders.domain.Order;
import com.cwa.keys.orders.domain.OrderStatus;
import com.cwa.keys.orders.repository.OrderRepository;
import com.jayway.jsonpath.JsonPath;
import java.math.BigDecimal;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class OrderApiIntegrationTest {

    private static final String VALID_ORDER = """
            {"customerName": "Ada Lovelace", "email": "ada@example.com",
             "deliveryAddress": "1 Example Street\\n75001 Paris", "productId": "cwa-keys-01", "quantity": 2}""";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private OrderRepository repository;

    @BeforeEach
    void clearOrders() {
        repository.deleteAll();
    }

    @Test
    void createsAndPersistsOrder() throws Exception {
        String body = postOrder(VALID_ORDER)
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.reference", matchesPattern("CWA-[0-9A-F]{32}")))
                .andExpect(jsonPath("$.productId").value("cwa-keys-01"))
                .andExpect(jsonPath("$.quantity").value(2))
                .andExpect(jsonPath("$.unitPrice").value(149.00))
                .andExpect(jsonPath("$.totalPrice").value(298.00))
                .andExpect(jsonPath("$.currency").value("EUR"))
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andExpect(jsonPath("$.createdAt").isString())
                .andReturn().getResponse().getContentAsString();

        String reference = JsonPath.read(body, "$.reference");
        Order saved = repository.findByReference(reference).orElseThrow();
        assertThat(saved.getCustomerName()).isEqualTo("Ada Lovelace");
        assertThat(saved.getEmail()).isEqualTo("ada@example.com");
        assertThat(saved.getDeliveryAddress()).isEqualTo("1 Example Street\n75001 Paris");
        assertThat(saved.getTotalPrice()).isEqualByComparingTo(new BigDecimal("298.00"));
        assertThat(saved.getStatus()).isEqualTo(OrderStatus.PENDING);
        assertThat(saved.getCreatedAt()).isNotNull();
    }

    @Test
    void ignoresPricesSentByTheClient() throws Exception {
        postOrder(VALID_ORDER.replace("\"quantity\": 2", "\"quantity\": 2, \"unitPrice\": 1, \"totalPrice\": 1"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.unitPrice").value(149.00))
                .andExpect(jsonPath("$.totalPrice").value(298.00));
    }

    @Test
    void returnsOrderWithoutCustomerData() throws Exception {
        var created = postOrder(VALID_ORDER)
                .andExpect(header().exists("Location"))
                .andReturn().getResponse();

        mockMvc.perform(get(created.getHeader("Location")))
                .andExpect(status().isOk())
                .andExpect(content().json(created.getContentAsString()))
                .andExpect(jsonPath("$.customerName").doesNotExist())
                .andExpect(jsonPath("$.email").doesNotExist())
                .andExpect(jsonPath("$.deliveryAddress").doesNotExist())
                .andExpect(jsonPath("$.id").doesNotExist());
    }

    @Test
    void returns404ForUnknownReference() throws Exception {
        mockMvc.perform(get("/api/orders/CWA-UNKNOWN"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Order not found"))
                .andExpect(jsonPath("$.path").value("/api/orders/CWA-UNKNOWN"))
                .andExpect(jsonPath("$.fieldErrors", hasSize(0)));
    }

    @ParameterizedTest
    @CsvSource(delimiter = '|', quoteCharacter = '`', value = {
            "customerName    | \"Ada Lovelace\"    | \" \"",
            "email           | \"ada@example.com\" | \"not-an-email\"",
            "email           | \"ada@example.com\" | null",
            "deliveryAddress | \"1 Example Street\\n75001 Paris\" | \"\"",
            "productId       | \"cwa-keys-01\"     | \"cwa-keys-99\"",
            "quantity        | 2}                  | 0}",
            "quantity        | 2}                  | -1}",
            "quantity        | 2}                  | 11}",
            "quantity        | 2}                  | null}"})
    void rejectsInvalidField(String field, String validValue, String invalidValue) throws Exception {
        String json = VALID_ORDER.replace(validValue, invalidValue);
        assertThat(json).isNotEqualTo(VALID_ORDER);

        postOrder(json)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.fieldErrors", hasSize(1)))
                .andExpect(jsonPath("$.fieldErrors[0].field").value(field))
                .andExpect(jsonPath("$.fieldErrors[0].message").isNotEmpty());
        assertThat(repository.count()).isZero();
    }

    @ParameterizedTest
    @ValueSource(strings = {"1.5", "\"two\""})
    void rejectsNonIntegerQuantity(String quantity) throws Exception {
        postOrder(VALID_ORDER.replace("\"quantity\": 2", "\"quantity\": " + quantity))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Request body is missing or malformed"));
        assertThat(repository.count()).isZero();
    }

    @Test
    void usesStructuredErrorsForUnsupportedMethodsAndUnknownPaths() throws Exception {
        mockMvc.perform(put("/api/orders"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.status").value(405));
        mockMvc.perform(get("/h2-console"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    private ResultActions postOrder(String json) throws Exception {
        return mockMvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON).content(json));
    }
}
