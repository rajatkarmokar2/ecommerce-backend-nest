# Ecommerce Backend API

A NestJS REST API for an ecommerce application. The backend uses MongoDB for persistence, JWT authentication stored in an HTTP-only cookie, Swagger for API documentation, and local storage for uploaded product images.

## Features

- User registration, login, profile, and logout
- Role-based access with `USER` and `ADMIN` roles
- Product listing and product details
- Admin product creation, editing, deletion, and image upload
- Shopping cart management
- Orders and order status updates
- Payment and shipping-address workflows
- Wishlist management
- Request IDs, validation, security headers, rate limiting, logging, timeout handling, and centralized error handling

## Requirements

- Node.js 18 or newer
- MongoDB
- npm

## Installation

```bash
npm install
```

Create a `.env` file in the project root:

```env
MONGO_URI=mongodb://127.0.0.1:27017/ecommerce
JWT_SECRET=replace-with-a-long-random-secret
PORT=4000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
```

`MONGO_URI` and `JWT_SECRET` are required by the database and authentication configuration. `PORT` defaults to `4000` when it is not provided. Do not commit the `.env` file or real production credentials.

Start the development server:

```bash
npm run start:dev
```

The API is available at:

- Base URL: `http://localhost:4000/api/v1`
- Swagger UI: `http://localhost:4000/api/v1/docs`
- OpenAPI JSON: `http://localhost:4000/swagger.json`

## Demo Accounts

These accounts must already exist in the configured database:

| Role | Email | Password |
| --- | --- | --- |
| User | `test@gmail.com` | `secret` |
| Admin | `admin@gmail.com` | `secret` |

Use `POST /api/v1/auth/login` to sign in. The server returns an HTTP-only `token` cookie. Clients must preserve and send cookies on later requests; for browser clients, use `credentials: 'include'` or configure Axios with `withCredentials: true`.

Example login request:

```bash
curl -i -c cookies.txt -H "Content-Type: application/json" ^
	-d "{\"email\":\"test@gmail.com\",\"password\":\"secret\"}" ^
	http://localhost:4000/api/v1/auth/login
```

Example authenticated request:

```bash
curl -b cookies.txt http://localhost:4000/api/v1/auth/profile
```

## Main Endpoints

All paths below are relative to `http://localhost:4000/api/v1`.

### Authentication

- `POST /auth/login` - Sign in and set the authentication cookie
- `POST /auth/register` - Create a user account
- `GET /auth/profile` - Get the current user's profile
- `POST /auth/logout` - Clear the authentication cookie

### Products

- `GET /products` - List products; supports query parameters defined by `ProductQueryDto`
- `GET /products/:id` - Get one product
- `POST /products` - Create a product; admin only
- `PATCH /products/:id` - Update a product; admin only
- `DELETE /products/:id` - Delete a product; admin only
- `POST /products/upload` - Upload a product image as multipart form data using the `file` field; admin only

Uploaded files are served from `/uploads/products/<filename>`.

### Other Modules

The API also provides cart, order, payment, user, and wishlist endpoints. Swagger UI is the authoritative interactive reference for their request bodies, parameters, responses, and authorization requirements.

## Useful Commands

```bash
npm run build       # Compile the application
npm run lint        # Run ESLint and apply fixes
npm test            # Run unit tests
npm run test:e2e    # Run end-to-end tests
npm run start:prod  # Run the compiled application
```

## Security Notes

- Authentication tokens are stored in an HTTP-only cookie named `token`.
- Public product reads and authentication routes do not require a token.
- Product writes require the `ADMIN` role.
- Validation rejects unknown request fields.
- Production deployments should use HTTPS, a strong `JWT_SECRET`, secure database credentials, and an explicitly configured frontend origin.
