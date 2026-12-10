# FoodieFreak — role-separated React frontend

React + Vite frontend for the FoodieFreak FastAPI API specification. The UI has two independent portals. A customer cannot navigate into the owner portal, and an owner cannot navigate into the customer portal. Backend authorization must still enforce every permission; frontend route guards are not a security boundary.

## Requirements
- Node.js 18.18+ (Node 20 LTS recommended)
- npm
- FoodieFreak FastAPI backend

## Run locally

```bash
npm install
cp .env.example .env
npm run dev
```

Open the Vite URL, normally `http://localhost:5173`.

## Environment

```env
VITE_API_BASE_URL=https://foodiefreak.onrender.com
VITE_WS_BASE_URL=wss://foodiefreak.onrender.com
VITE_RAZORPAY_KEY_ID=rzp_test_your_key_id
```

For a local FastAPI server, set `VITE_API_BASE_URL=http://127.0.0.1:8000`. Restart Vite after changing `.env`.

## Portals and role mapping

The login response is followed by `GET /auth/me` when it does not contain a recognized profile. The backend profile must identify the role using `role` or `role_id`:

- `1` / `customer` → `/customer`
- `3` / `owner` / `canteen owner` → `/owner`

Unknown or missing roles are rejected instead of silently treating the account as a customer. If your backend uses different role IDs or a different `/auth/me` response shape, update `normalizeUser()` in `src/context/AuthContext.jsx` after confirming the real response in Swagger.

### Customer portal
- Browse food and categories; view today's menu
- Add, update and remove cart items; view cart summary
- Place orders, view order history/status and cancel orders
- View payment history
- View notifications and update profile

### Canteen owner portal
- Owner dashboard metrics and recent canteen orders
- Food item CRUD and availability
- Category management
- Daily menu publishing, updates and history-capable API layer
- Canteen order workflow: prepare, ready, complete and cancel
- Payment history and refund request
- Revenue, order, customer and daily-sales reports

Portal route trees, navigation and dashboards are separate. Owner-only pages are not mounted under the customer route tree and vice versa.

## API organization

- `src/api/client.js` — Axios client, bearer token, refresh handling and error formatting
- `src/api/endpoints.js` — endpoint definitions from the supplied OpenAPI specification
- `src/api/customer.js` — customer-facing API surface
- `src/api/owner.js` — canteen-owner API surface

The endpoint definitions remain centralized. The backend must verify the caller's role and ownership of records.

## Backend CORS is required

If DevTools shows `OPTIONS /login` returning `405 Method Not Allowed`, the backend is not successfully handling the browser's CORS preflight. This cannot be fixed in React. Follow `CORS_BACKEND_SETUP.md`, add `CORSMiddleware` to the existing FastAPI app, allow the exact frontend origin, and redeploy the backend.

## API contract items to verify against the live backend

The supplied OpenAPI export had some incomplete or ambiguous details:

1. `POST /login` declares the JSON email/password body, while `/auth/login` appeared without a request body. This frontend currently uses `POST /login` with JSON.
2. The exact login and `/auth/me` response schemas were not fully described. The auth layer recognizes common token property names and role fields but should be aligned to the actual response.
3. `GET /canteen/order{id}` is an unusual path. Verify the real route before relying on the canteen-order detail action.
4. Several response schemas were empty or generic. Data extraction supports common response wrappers, but exact live response examples may require field mapping.
5. The food-item detail response was declared as boolean in the supplied schema. Verify whether that is intentional.
6. `POST /post/order` was shown without a request body; the frontend follows that contract.
7. The supplied specification did not define WebSocket event payloads or a confirmed WebSocket route. Live order tracking is not claimed as implemented.
8. Payment create/verify endpoints exist, but the exact Razorpay checkout response contract was not fully specified. The frontend does not expose or store any Razorpay secret key.
9. PDF report responses may be binary or JSON; confirm response media types before enabling file download behavior.

## Build and preview

```bash
npm run build
npm run preview
```

Deploy the generated `dist/` directory to a static host. Configure `VITE_API_BASE_URL` in that host's environment settings.
