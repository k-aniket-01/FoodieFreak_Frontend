# Required FastAPI CORS configuration

The browser error `OPTIONS /login -> 405 Method Not Allowed` is a backend CORS preflight failure. React cannot fix this by changing Axios or the Vite configuration. Add CORS middleware to the FastAPI application that serves `https://foodiefreak.onrender.com`.

```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()  # use your existing FastAPI instance; do not create a second app

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "https://YOUR-DEPLOYED-FRONTEND-DOMAIN",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

Replace `https://YOUR-DEPLOYED-FRONTEND-DOMAIN` with the exact frontend origin (scheme + hostname, no trailing slash). Keep `allow_origins` explicit when `allow_credentials=True`. Ensure this middleware is installed on the same `app` object where your routers are registered. Redeploy/restart the backend after the change.

After deployment, the browser's preflight `OPTIONS` request should return a successful response (usually 200 or 204) with `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, and `Access-Control-Allow-Headers` headers. The browser can then send the actual `POST /login` request.
