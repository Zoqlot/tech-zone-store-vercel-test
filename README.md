# Tech Zone

An online store for gaming PCs, laptops, monitors, PC components and accessories. It has a plain HTML/CSS/JavaScript frontend and a Node.js + Express + MongoDB backend. Prices are in **EGP**.

## Features

- Landing page with category highlights and featured products
- Product catalogue with category filtering, plus a detail page for each product
- Shopping cart saved in the browser (`localStorage`)
- Checkout that creates an order through the API (cash or card, flat shipping fee of 100 EGP)
- Register and login pages (demo-grade, browser-only, see [Known limitations](#known-limitations))
- Product management page (add, edit and delete products)
- About page with team members
- Dark and light theme toggle that remembers your choice

## Tech stack

| Layer    | Technology                                                  |
| -------- | ----------------------------------------------------------- |
| Frontend | HTML, CSS, vanilla JavaScript (no build step)               |
| Backend  | Node.js, Express 5, Mongoose 9, CORS, dotenv                |
| Database | MongoDB (collections `Products` and `Orders`)               |
| Dev tool | nodemon                                                     |

## Project structure

```
TechZone-Handover/
├── .gitignore               # ignores node_modules/, .env, *.bak, .DS_Store
├── backend/
│   ├── server.js            # Express app, validation helpers and all API routes
│   ├── seed.js              # Loads products from data.js into MongoDB (upsert)
│   ├── data.js              # Seed data: 20 products across 5 categories
│   ├── models/
│   │   ├── Product.js       # Product schema
│   │   └── Order.js         # Order schema
│   ├── package.json
│   ├── package-lock.json
│   └── .env                 # PORT and MONGODB_URI (placeholder values, see Setup)
└── frontend/
    ├── config.js            # API_BASE, the one place that holds the backend URL
    ├── common.js            # Shared on every page: theme toggle, smooth scroll, navbar cart/login controls
    ├── index.html / landing.css / landing.js     # Home page
    ├── products.html / .css / .js                # Catalogue
    ├── product.html / .css / .js                 # Single product page
    ├── cart.html / .css / .js                    # Cart
    ├── checkout.html / .css / .js                # Checkout form and order submission
    ├── login.html, register.html / auth.css / auth.js   # Accounts
    ├── manage.html / .css / .js                  # Product management (CRUD)
    ├── about.html / .css / .js                   # About page
    └── pics/                # Category images, logo and team photos
```

## Getting started

### Prerequisites

- A recent LTS version of [Node.js](https://nodejs.org/) and npm
- A MongoDB database, either local or [MongoDB Atlas](https://www.mongodb.com/atlas)

### 1. Configure the backend

`backend/.env` is listed in `.gitignore`. The file in this archive holds placeholder values, so replace them with your own:

```env
PORT=3000
MONGODB_URI=<your MongoDB connection string>
```

Never commit real credentials.

### 2. Install and seed

```bash
cd backend
npm install
npm run seed      # inserts or updates the 20 products from data.js
```

The seed script upserts by product `id`, so you can run it again without creating duplicates.

### 3. Start the backend

```bash
npm start         # node server.js
# or, with auto-reload during development:
npm run dev       # nodemon server.js
```

The API is then available at `http://localhost:3000`, and `GET /` returns a welcome message.

### 4. Open the frontend

The frontend is static, so it needs no build step. Either open `frontend/index.html` in a browser or serve the folder, for example:

```bash
cd frontend
npx serve .
```

The frontend finds the backend through `frontend/config.js`:

```js
window.TechZone.API_BASE = 'http://localhost:3000/api';
```

If you change the backend port or deploy it elsewhere, edit that one line.

## API reference

Base URL: `http://localhost:3000/api`

### Products

| Method | Endpoint          | Description                                                    |
| ------ | ----------------- | -------------------------------------------------------------- |
| GET    | `/products`       | List all products. Filter with `?category=laptops`             |
| GET    | `/products/:id`   | Get one product by its string `id`                             |
| POST   | `/products`       | Create a product                                               |
| PUT    | `/products/:id`   | Update a product (`id` itself can't be changed)                |
| DELETE | `/products/:id`   | Delete a product                                               |

**Product fields**

| Field      | Type       | Notes                                                                           |
| ---------- | ---------- | ------------------------------------------------------------------------------- |
| `id`       | string     | Unique slug such as `zone-pro-1440p` (lowercase letters, digits and hyphens)    |
| `name`     | string     | Required                                                                        |
| `category` | string     | One of `gaming-pcs`, `laptops`, `monitors`, `components`, `accessories`         |
| `type`     | string     | Label such as "Gaming PC" or "Graphics card"                                    |
| `price`    | number     | Non-negative                                                                    |
| `specs`    | string[]   | At least one non-empty string                                                   |

### Orders

| Method | Endpoint   | Description                               |
| ------ | ---------- | ----------------------------------------- |
| GET    | `/orders`  | List all orders, newest first             |
| POST   | `/orders`  | Create an order                           |

**Create-order body**

```json
{
  "customerName": "Jane Doe",
  "email": "jane@example.com",
  "phone": "+20 100 000 0000",
  "country": "Egypt",
  "city": "Cairo",
  "fullAddress": "12 Example St.",
  "postalCode": "11511",
  "paymentMethod": "cash",
  "items": [{ "productId": "legion-5", "quantity": 1 }]
}
```

- `paymentMethod` must be `cash` or `card`.
- `postalCode` is optional.
- The server looks up each product itself and uses the stored **name and price**. It does not trust prices sent by the client.
- `total` = sum of (price × quantity) **+ 100 EGP** shipping.
- New orders start with status `pending`. The other statuses are `processing`, `completed` and `cancelled`.

Errors come back as JSON with a `message` field: `400` for validation problems, `404` for an unknown product, `500` for server errors.

## Data

`backend/data.js` holds 20 products in total:

| Category      | Count |
| ------------- | ----- |
| `gaming-pcs`  | 3     |
| `laptops`     | 3     |
| `monitors`    | 3     |
| `components`  | 8     |
| `accessories` | 3     |

To change the catalogue, either edit `data.js` and run `npm run seed` again, or use the management page (`manage.html`).

## How the frontend fits together

- Every page loads `config.js` first, then `common.js` (all pages except checkout), then its own script.
- `common.js` adds the cart icon with item badge and the login/logout controls to the navbar, and handles the theme toggle.
- Cart contents live in `localStorage` under `techzoneCart`.
- `cart.js` sends logged-out visitors to `login.html?next=checkout.html`.
- `checkout.js` posts the order to `/api/orders`.

## Known limitations

These are worth knowing before taking the project further:

1. **Authentication is browser-only.** Accounts and sessions are stored in `localStorage` or `sessionStorage` (passwords are salted and SHA-256 hashed in the browser). The backend has no user model, no sessions and no tokens, so this is suitable for a demo only.
2. **The product API and management page are unprotected.** Anyone who can reach the server can create, edit or delete products. `manage.html` has no login check, and `GET /api/orders` exposes all customer data without authorization. Add server-side authentication and authorization before any real deployment.
3. **CORS is fully open** (`app.use(cors())`). Restrict it to your frontend's origin in production.
4. **The shipping fee (100 EGP) is hard-coded in three places:** `server.js`, `cart.js` and `checkout.js`. Keep them in sync, or move the value to one shared source.
5. **No online payment is processed.** `card` is stored as a payment method label only.
6. **The server doesn't check stock levels.** The product model has no stock field.
7. **Minor housekeeping:** `backend/package.json` lists `"main": "index.js"`, but the entry point is `server.js`. The `name`, `description` and `author` fields are also unfilled.
8. **No automated tests** are included.

## Team

The team members who built Tech Zone are listed with their photos on the About page (`frontend/about.html`).
