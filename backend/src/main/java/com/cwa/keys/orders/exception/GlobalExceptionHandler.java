package com.cwa.keys.orders.exception;

import com.cwa.keys.orders.dto.ApiError;
import java.time.Instant;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.ServletWebRequest;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

/** Gives every error, including Spring MVC's own (405, 415...), the same JSON structure. */
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(OrderNotFoundException.class)
    ResponseEntity<Object> handleOrderNotFound(OrderNotFoundException ex, WebRequest request) {
        return respond(HttpStatus.NOT_FOUND, HttpHeaders.EMPTY, ex.getMessage(), List.of(), request);
    }

    @ExceptionHandler(UnknownProductException.class)
    ResponseEntity<Object> handleUnknownProduct(UnknownProductException ex, WebRequest request) {
        return respond(HttpStatus.BAD_REQUEST, HttpHeaders.EMPTY, ex.getMessage(),
                List.of(new ApiError.FieldError("productId", ex.getMessage())), request);
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<Object> handleUnexpected(Exception ex, WebRequest request) {
        log.error("Unexpected error", ex);
        return respond(HttpStatus.INTERNAL_SERVER_ERROR, HttpHeaders.EMPTY,
                "An unexpected error occurred", List.of(), request);
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(
            MethodArgumentNotValidException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        List<ApiError.FieldError> fieldErrors = ex.getBindingResult().getFieldErrors().stream()
                .map(error -> new ApiError.FieldError(error.getField(), error.getDefaultMessage()))
                .toList();
        return respond(status, headers, "Validation failed", fieldErrors, request);
    }

    @Override
    protected ResponseEntity<Object> handleHttpMessageNotReadable(
            HttpMessageNotReadableException ex, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        return respond(status, headers, "Request body is missing or malformed", List.of(), request);
    }

    @Override
    protected ResponseEntity<Object> handleExceptionInternal(
            Exception ex, Object body, HttpHeaders headers, HttpStatusCode status, WebRequest request) {
        if (status.is5xxServerError()) {
            log.error("Request failed", ex);
        }
        return respond(status, headers, reasonPhrase(status), List.of(), request);
    }

    private ResponseEntity<Object> respond(HttpStatusCode status, HttpHeaders headers, String message,
                                           List<ApiError.FieldError> fieldErrors, WebRequest request) {
        String path = ((ServletWebRequest) request).getRequest().getRequestURI();
        ApiError error = new ApiError(
                Instant.now(), status.value(), reasonPhrase(status), message, path, fieldErrors);
        return ResponseEntity.status(status).headers(headers).body(error);
    }

    private static String reasonPhrase(HttpStatusCode status) {
        HttpStatus resolved = HttpStatus.resolve(status.value());
        return resolved != null ? resolved.getReasonPhrase() : "Error";
    }
}
