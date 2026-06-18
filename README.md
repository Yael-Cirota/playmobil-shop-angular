# Playmobil Shop Angular

Frontend application for a Playmobil e-commerce experience.

## Project Overview

This project is a Playmobil shop web app where users can browse products, place orders, and manage account-related flows.

Key capabilities include:

- Product browsing and shopping flow
- User account and order experience
- Admin management sections
- Custom photo book cover generation as an additional feature
- AI shopping chat assistant
- Semantic product search

## Custom Cover Feature

This app includes an AI cover generation flow:

- User reaches the photo cover page after checkout.
- The app opens the device camera and captures a portrait.
- It sends a request to the backend `POST /api/covers/generate` endpoint.
- It displays returned cover images in a gallery for selection.

## Architecture

The solution is split into two main applications:

- Angular frontend (`playmobil-shop-angular`): UI, routing, user/admin experiences, cart, checkout, and custom cover page.
- ASP.NET Core backend (`Backend-for-playmobil-shop`): REST APIs, business services, repositories, and database access.

Backend repository:

- https://github.com/Yael-Cirota/Backend-for-playmobil-shop

Frontend architecture:

- Route-based feature areas: product catalog, product details, cart, checkout, account area, admin console, authentication, and photo book cover.
- Service-based API access layer (for example, cover generation API integration).
- Component-driven UI with standalone components and PrimeNG widgets.

Backend architecture:

- Controller layer (`ProductsController`, `OrdersController`, `UsersController`, `CategoriesController`, `CoversController`, etc.).
- Service layer for business logic (`ProductService`, `OrderService`, `UserService`, `CategoryService`, `CoverService`, etc.).
- Repository layer for persistence (`ProductRepository`, `OrderRepository`, `UserRepository`, `CategoryRepository`, etc.).
- Entity/DTO separation and EF Core database context (`ApiDBContext`).

High-level system flow:

1. User interacts with Angular routes (browse products, cart, checkout, account/admin actions).
2. Frontend sends HTTP requests to backend API endpoints.
3. API controllers validate requests and delegate business logic to services.
4. Services use repositories to read/write data via EF Core.
5. Backend returns DTO responses to the frontend.
6. Frontend updates UI state and renders results.

Cover generation is an optional flow inside this architecture:

1. After checkout, frontend can route to `photo-book-cover` with order/product context.
2. Frontend sends image data to `POST /api/covers/generate`.
3. Backend `CoversController` uses `CoverService` to generate personalized covers.
4. Generated cover results are returned to the frontend gallery.

Architecture diagram:

```text
[Angular Frontend]
	Routes + Components + UI State
	(Catalog, Cart, Checkout, Account, Admin, Cover)
								|
								| HTTP (REST)
								v
[ASP.NET Core API]
	Controllers -> Services -> Repositories -> EF Core DbContext -> Database
								|
								| DTO responses
								v
[Angular Frontend]
	Rendered pages and user interactions
```

## Prerequisites

- Node.js 20+
- npm 10+
- Angular CLI 21+
- Running backend API project (`Backend-for-playmobil-shop`)
- Running Python AI service project (`ai_service`) for chat and semantic search

## Install Dependencies

```bash
npm install
```

## Configure Backend API URL

The cover service currently uses this base URL:

```ts
https://localhost:44313/api
```

If your backend runs on a different URL/port, update it in:

`src/app/services/cover-service.ts`

Other frontend services also call backend APIs at:

- `http://localhost:5267/api`

In particular:

- `src/app/services/chat-service.ts` -> `POST /api/chat`
- `src/app/services/search-service.ts` -> `POST /api/search`

The backend chat/search endpoints rely on the local Python AI service running at:

- `http://localhost:8010`

If this service is down, chat/search requests from the frontend will fail.

## Start Order (Important)

Start services in this order:

1. Python AI service (`ai_service`)

```bash
cd ../ai_service
python -m uvicorn chat_service:app --reload --port 8010
```

2. ASP.NET backend (`Backend-for-playmobil-shop`)

```bash
cd ../Backend-for-playmobil-shop
dotnet run --project WebApiShop
```

3. Angular frontend (`playmobil-shop-angular`)

```bash
cd ../playmobil-shop-angular
ng serve
```

If Python exits or port `8010` is blocked, backend `api/chat` and `api/search` will not work.

## Chat And Semantic Search Notes

- Chat UI calls backend `POST /api/chat`, which forwards to Python `/chat`.
- Product page semantic search calls backend `POST /api/search`, which forwards to Python `/search`.
- Search in filters triggers semantic search and updates product cards with ranked results.

## Run The App

```bash
ng serve
```

Open:

```text
http://localhost:4200/
```

## Build

```bash
ng build
```

Build output is generated in `dist/`.

## Tests

Unit tests:

```bash
ng test
```

End-to-end tests:

```bash
ng e2e
```

## Notes

- Camera permissions are required only for the custom cover feature.
- The photo cover page expects query params from checkout (`orderId`, `productId`, `productName`, `boxImageUrl`).

## Angular CLI Reference

For detailed Angular CLI commands, see:
[Angular CLI Overview and Command Reference](https://angular.dev/tools/cli)
