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

## Screenshots

### Home Page

| Light Theme | Dark Theme |
|---|---|
| ![Home Page - Light Theme](docs/screenshots/home-light.png) | ![Home Page - Dark Theme](docs/screenshots/home-dark.png) |

### Products and Product Details

| Products Catalogue | Product Details |
|---|---|
| ![Products Page](docs/screenshots/products.png) | ![Product Details](docs/screenshots/product-details.png) |

### Cart and Product Management

| Shopping Cart | Manage Products |
|---|---|
| ![Shopping Cart](docs/screenshots/cart.png) | ![Manage Products](docs/screenshots/manage-products.png) |

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | HTML, CSS, vanilla JavaScript (no build step) |
| Backend | Node.js, Express 5, Mongoose 9, CORS, dotenv |
| Database | MongoDB (collections `Products` and `Orders`) |
| Dev Tool | nodemon |

## Project Structure

```text
tech-zone-store/
├── .gitignore
├── README.md
├── docs/
│   └── screenshots/
│       ├── home-light.png
│       ├── home-dark.png
│       ├── products.png
│       ├── product-details.png
│       ├── cart.png
│       └── manage-products.png
├── backend/
│   ├── server.js
│   ├── seed.js
│   ├── data.js
│   ├── models/
│   │   ├── Product.js
│   │   └── Order.js
│   ├── package.json
│   └── package-lock.json
└── frontend/
    ├── config.js
    ├── common.js
    ├── index.html
    ├── landing.css
    ├── landing.js
    ├── products.html
    ├── products.css
    ├── products.js
    ├── product.html
    ├── product.css
    ├── product.js
    ├── cart.html
    ├── cart.css
    ├── cart.js
    ├── checkout.html
    ├── checkout.css
    ├── checkout.js
    ├── login.html
    ├── register.html
    ├── auth.css
    ├── auth.js
    ├── manage.html
    ├── manage.css
    ├── manage.js
    ├── about.html
    ├── about.css
    ├── about.js
    └── pics/
```

## Getting Started

### Prerequisites

- A recent LTS version of [Node.js](https://nodejs.org/) and npm
- A MongoDB database, either local or [MongoDB Atlas](https://www.mongodb.com/atlas)

### 1. Configure the Backend

Create a `.env` file inside the `backend` directory:

```env
PORT=3000
MONGODB_URI=<your MongoDB connection string>
```

The `.env` file is ignored by Git. Never commit real database credentials.

### 2. Install Dependencies and Seed the Database

```bash
cd backend
npm install
npm run seed
```

The seed script inserts or updates the 20 products from `data.js` into MongoDB.

The seed script upserts by product `id`, so you can run it again without creating duplicates.

### 3. Start the Backend

```bash
npm start
```

Or, with automatic reload during development:

```bash
npm run dev
```

The API is then available at `http://localhost:3000`, and `GET /` returns a welcome message.

### 4. Open the Frontend

The frontend is static, so it needs no build step. Either open `frontend/index.html` in a browser or serve the folder, for example:

```bash
cd frontend
npx serve .
```

The frontend finds the backend through `frontend/config.js`. Use the matching API base for your environment:

- Local development: `http://localhost:3000/api`
- Online Vercel test deployment: `https://tech-zone-store-api.vercel.app/api`

For this repository's deployed test copy, `frontend/config.js` is set to the Vercel API URL. Sabra's original repository keeps the localhost URL for local development.

## API Reference

Base URL: `http://localhost:3000/api`

### Products

| Method | Endpoint | Description |
|---|---|---|
| GET | `/products` | List all products. Filter with `?category=laptops` |
| GET | `/products/:id` | Get one product by its string `id` |
| POST | `/products` | Create a product |
| PUT | `/products/:id` | Update a product (`id` itself can't be changed) |
| DELETE | `/products/:id` | Delete a product |

**Product Fields**

| Field | Type | Notes |
|---|---|---|
| `id` | string | Unique slug such as `zone-pro-1440p` (lowercase letters, digits and hyphens) |
| `name` | string | Required |
| `category` | string | One of `gaming-pcs`, `laptops`, `monitors`, `components`, `accessories` |
| `type` | string | Label such as "Gaming PC" or "Graphics card" |
| `price` | number | Non-negative |
| `specs` | string[] | At least one non-empty string |

### Orders

| Method | Endpoint | Description |
|---|---|---|
| GET | `/orders` | List all orders, newest first |
| POST | `/orders` | Create an order |

**Create-Order Body**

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
  "items": [
    {
      "productId": "legion-5",
      "quantity": 1
    }
  ]
}
```

- `paymentMethod` must be `cash` or `card`.
- `postalCode` is optional.
- The server looks up each product itself and uses the stored **name and price**. It does not trust prices sent by the client.
- `total` = sum of (price × quantity) **+ 100 EGP** shipping.
- New orders start with status `pending`. The other statuses are `processing`, `completed` and `cancelled`.

Errors come back as JSON with a `message` field:

- `400` for validation problems
- `404` for an unknown product
- `500` for server errors

## Data

`backend/data.js` holds 20 products in total:

| Category | Count |
|---|---:|
| `gaming-pcs` | 3 |
| `laptops` | 3 |
| `monitors` | 3 |
| `components` | 8 |
| `accessories` | 3 |
| **Total** | **20** |

To change the catalogue, either edit `data.js` and run `npm run seed` again, or use the management page (`manage.html`).

## How the Frontend Fits Together

- Every page loads `config.js` first, then `common.js` (all pages except checkout), then its own script.
- `common.js` adds the cart icon with item badge and the login/logout controls to the navbar, and handles the theme toggle.
- Cart contents live in `localStorage` under `techzoneCart`.
- `cart.js` sends logged-out visitors to `login.html?next=checkout.html`.
- `checkout.js` posts the order to `/api/orders`.

## Known Limitations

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
