# CWA-KEYS Store

> Built for builders.

A demo e-commerce store for **CWA-KEYS**, a fictional premium mechanical keyboard brand from Coding With Armand. It has a React storefront, a Spring Boot order API, and product photos and videos generated with AI.

![CWA-KEYS Developer Edition keyboard](frontend/public/assets/images/hero-keyboard-1600.webp)

This is a demonstration: the product is not for sale, no payment is processed, and the API has no authentication.

## Stack

| Part | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite 8, Tailwind CSS 4 |
| Backend | Java 21, Spring Boot 4, Spring Data JPA, H2 |
| Media | Higgsfield MCP with Claude Code |

The frontend handles the product page, cart and checkout. The backend only manages orders, and it alone decides the price: the frontend never sends one.

## Getting started

You need Java 21, Maven, and Node.js 20.19+ (20.x) or 22.12+.

Start the API on http://localhost:8080:

```bash
cd backend
mvn spring-boot:run
```

In a second terminal, start the storefront on http://localhost:5173:

```bash
cd frontend
npm install
npm run dev
```

In development, Vite forwards `/api` requests to port 8080.

Orders are stored in `backend/data/` and survive a restart. To start fresh, stop the API and delete that folder.

## API

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/orders` | Create an order. Returns `201`. |
| `GET` | `/api/orders/{reference}` | Get an order confirmation. Returns `404` if it does not exist. |

```bash
curl -i http://localhost:8080/api/orders \
  -H 'Content-Type: application/json' \
  -d '{
    "customerName": "Ada Lovelace",
    "email": "ada@example.com",
    "deliveryAddress": "1 Example Street, Paris",
    "productId": "cwa-keys-01",
    "quantity": 2
  }'
```

Example response:

```json
{
  "reference": "CWA-0123456789ABCDEF0123456789ABCDEF",
  "productId": "cwa-keys-01",
  "quantity": 2,
  "unitPrice": 149.00,
  "totalPrice": 298.00,
  "currency": "EUR",
  "status": "PENDING",
  "createdAt": "2026-12-24T18:00:00.123456Z"
}
```

- `cwa-keys-01` is the only product, and the quantity must be from 1 to 10.
- Responses never include the customer's name, email or address.
- Invalid orders return `400`, with the details in `fieldErrors`.

## Tests and build

```bash
# Backend tests
cd backend && mvn test

# Frontend lint and production build
cd frontend && npm run lint && npm run build
```

The `/api` proxy exists only in the Vite development server. A production deployment needs its own routing from `/api` to the backend.

## Project structure

```
assets/      Original photos, videos and music
backend/     Spring Boot order API
frontend/    React storefront, with web-optimized media in public/assets/
prompts/     Prompts used to build the project, in order
references/  Product reference photo
```

## How it was built

The project was built with Claude Code from the numbered prompts in [`prompts/`](prompts/): creative direction, photos, videos, frontend, then backend.

## Credits

The commercial's music comes from Pixabay, under the Pixabay Content License. See [`CREDITS.txt`](assets/videos/music/CREDITS.txt).
