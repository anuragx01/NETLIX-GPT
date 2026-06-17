# AI Streaming Platform MERN Guide

This guide explains the backend-first MERN migration in beginner-friendly language. The project now has a production-style Express API in `server/` and the React frontend has started using that API for auth, movies, and AI search.

## Step 1: Backend Setup

### Folder Structure

```txt
server/
  package.json
  .env.example
  src/
    app.js
    server.js
    config/
    controllers/
    middleware/
    models/
    routes/
    services/
    utils/
    validators/
```

### Why We Need It

The frontend should focus on UI. The backend protects secrets, talks to MongoDB, talks to TMDB/OpenAI/Gemini, validates requests, and decides who is allowed to do what.

`app.js` builds the Express app. `server.js` starts the app and connects MongoDB. This separation makes testing easier.

### Complete Code

The complete backend setup code is in:

- `server/src/app.js`
- `server/src/server.js`
- `server/src/config/db.js`
- `server/src/config/env.js`
- `server/package.json`
- `server/.env.example`

### Code Explanation

`helmet` adds safer HTTP headers. `cors` allows the React app to call the API. `cookie-parser` reads refresh tokens from cookies. `express-mongo-sanitize` blocks MongoDB operator injection. `express-rate-limit` slows down brute-force requests.

### Interview Questions

- Why separate `app.js` and `server.js`?
- What is CORS?
- Why should API keys stay on the backend?
- What does middleware mean in Express?

### Best Practices

- Keep secrets in `.env`, never in React code.
- Use one central error handler.
- Keep controllers thin and move external API logic into services.

### Common Mistakes

- Putting TMDB/OpenAI keys in frontend files.
- Connecting MongoDB inside every controller.
- Returning stack traces in production.

### Resume Talking Point

Built a production-style Express backend using MVC architecture, centralized error handling, environment-based configuration, and security middleware.

## Step 2: Authentication

### Folder Structure

```txt
server/src/controllers/auth.controller.js
server/src/routes/auth.routes.js
server/src/middleware/auth.middleware.js
server/src/validators/auth.validators.js
server/src/utils/token.js
server/src/models/User.model.js
```

### Why We Need It

Authentication answers: “Who is this user?” Authorization answers: “What is this user allowed to do?” We use short-lived access tokens and longer-lived refresh tokens.

### Complete Code

The complete auth code is in the files above. Frontend calls are in:

- `src/services/apiClient.js`
- `src/services/authApi.js`
- `src/components/Login.js`
- `src/components/Header.js`
- `src/components/Body.js`

### Code Explanation

Signup hashes the password with bcrypt before saving. Login compares the raw password with the hashed password. The API returns an access token for normal requests and stores a refresh token in an HTTP-only cookie. HTTP-only means JavaScript cannot read it, which reduces token theft risk.

### Interview Questions

- Why hash passwords?
- What is the difference between access and refresh tokens?
- Why store refresh tokens as hashes in MongoDB?
- Why are protected routes important?

### Best Practices

- Access tokens should expire quickly.
- Refresh tokens should be revocable.
- Never store raw passwords or raw refresh tokens.
- Use HTTP-only cookies for refresh tokens.

### Common Mistakes

- Storing JWT secrets in GitHub.
- Using the same secret for access and refresh tokens.
- Keeping access tokens alive for weeks.

### Resume Talking Point

Implemented JWT authentication with refresh-token rotation, bcrypt password hashing, protected routes, and secure cookie handling.

## Step 3: User Profile

### Folder Structure

```txt
server/src/controllers/profile.controller.js
server/src/routes/profile.routes.js
server/src/models/User.model.js
server/src/models/History.model.js
```

### Why We Need It

A streaming app needs personalized data: profile details, saved movies, watch history, and continue watching progress.

### Complete Code

Profile code lives in `profile.controller.js`, `profile.routes.js`, `User.model.js`, and `History.model.js`.

### Code Explanation

`GET /api/profile/me` returns the logged-in user. `PATCH /api/profile/me` updates safe fields only. `POST /api/profile/history` stores watch progress and updates `continueWatching` when the movie is not completed.

### Interview Questions

- Why should users only update selected profile fields?
- How would you model continue watching?
- What is the difference between embedding and referencing in MongoDB?

### Best Practices

- Do not let users update sensitive fields like `role`.
- Keep watch history in its own collection because it can grow large.
- Limit history responses with pagination or a max result count.

### Common Mistakes

- Storing unlimited history inside the user document.
- Allowing users to change their own role.

### Resume Talking Point

Designed user profile, watch history, saved movies, and continue-watching data models with MongoDB and Mongoose.

## Step 4: Movie Management

### Folder Structure

```txt
server/src/controllers/movie.controller.js
server/src/routes/movie.routes.js
server/src/services/tmdb.service.js
src/services/movieApi.js
src/hooks/useNowPlayingMovies.js
src/hooks/usePopularMovies.js
src/hooks/useMovieTrailer.js
```

### Why We Need It

The frontend should not call TMDB directly with secret credentials. The backend acts as a safe proxy.

### Complete Code

Movie code is in the files above.

### Code Explanation

The frontend asks your backend for movies. The backend adds the TMDB key from `.env`, calls TMDB, and returns the result. This protects your TMDB key and gives you one place to add caching later.

### Interview Questions

- Why proxy third-party APIs through your backend?
- How would you add caching?
- What is the difference between trending, popular, top rated, and search endpoints?

### Best Practices

- Keep TMDB API key in backend `.env`.
- Validate query parameters.
- Add caching for popular/trending routes in production.

### Common Mistakes

- Shipping bearer tokens in React constants.
- Not handling failed third-party API calls.

### Resume Talking Point

Integrated TMDB through a backend service layer and migrated frontend movie hooks away from direct third-party API calls.

## Step 5: AI Features

### Folder Structure

```txt
server/src/controllers/ai.controller.js
server/src/routes/ai.routes.js
server/src/services/ai.service.js
server/src/models/Recommendation.model.js
server/src/models/ApiUsage.model.js
src/components/GptSearch.js
```

### Why We Need It

Users do not always search with exact titles. AI converts natural language like “motivational movies” into a better movie query.

### Complete Code

AI code is in the files above.

### Code Explanation

`POST /api/ai/recommend` receives a prompt, asks OpenAI or Gemini to convert it into a movie search intent, searches TMDB, saves the recommendation request, and returns movie cards.

### Interview Questions

- How do you prevent AI API abuse?
- Why store recommendation history?
- What is a fallback strategy when AI is unavailable?

### Best Practices

- Rate-limit AI endpoints.
- Store API usage for admin monitoring.
- Use structured JSON output from the AI provider.

### Common Mistakes

- Calling AI directly from the browser.
- Not logging usage or failures.
- Trusting AI output without validation.

### Resume Talking Point

Built natural-language movie search using OpenAI/Gemini intent parsing, TMDB recommendations, API usage logging, and request rate limiting.

## Step 6: Watchlist and Favorites

### Folder Structure

```txt
server/src/models/Watchlist.model.js
server/src/controllers/watchlist.controller.js
server/src/routes/watchlist.routes.js
server/src/validators/watchlist.validators.js
```

### Why We Need It

Watchlists let users save movies for later. Favorites are a special flag on watchlist items.

### Complete Code

Watchlist code is in the files above.

### Code Explanation

Each watchlist document belongs to one user. A unique index prevents the same user from adding the same movie twice.

### Interview Questions

- Why use a compound unique index?
- Why include `user` on every watchlist item?
- How would you paginate a large watchlist?

### Best Practices

- Always filter by `user: req.user._id`.
- Use database indexes for common lookups.
- Return 404 when the item does not belong to the user.

### Common Mistakes

- Deleting by item id only without checking ownership.
- Allowing duplicate saved movies.

### Resume Talking Point

Implemented a user-owned watchlist system with favorites, validation, and MongoDB compound indexes.

## Step 7: Admin Dashboard Backend

### Folder Structure

```txt
server/src/controllers/admin.controller.js
server/src/routes/admin.routes.js
server/src/models/ApiUsage.model.js
```

### Why We Need It

Admins need visibility into users, usage, and product health.

### Complete Code

Admin backend code is in the files above.

### Code Explanation

Admin routes use `protect` first, then `restrictTo("admin")`. That means the request must have a valid token and the user must have the admin role.

### Interview Questions

- What is role-based access control?
- Why should admin routes be separate?
- What analytics would you track for an AI product?

### Best Practices

- Never trust frontend admin checks alone.
- Keep audit and usage data.
- Limit admin list responses.

### Common Mistakes

- Hiding admin buttons in UI but leaving backend routes unprotected.
- Returning sensitive fields unnecessarily.

### Resume Talking Point

Added role-based admin APIs for user management, analytics, and AI/API usage monitoring.

## Step 8: Database Design

### Schemas Created

- `User`: account, role, saved movies, continue watching, refresh tokens.
- `Watchlist`: user-owned saved movies and favorites.
- `History`: watch progress and completed viewing.
- `Recommendation`: AI prompt history and returned movies.
- `ApiUsage`: provider usage for analytics and monitoring.

### Why We Need It

MongoDB stores app data as documents. Mongoose gives structure, validation, indexes, and helper methods.

### Interview Questions

- What is a Mongoose schema?
- When should you embed vs reference documents?
- Why are indexes important?

### Best Practices

- Index fields used in frequent queries.
- Keep fast-growing lists in separate collections.
- Use timestamps for analytics.

### Common Mistakes

- Putting all user activity inside one giant user document.
- Forgetting unique indexes for duplicate prevention.

### Resume Talking Point

Designed normalized MongoDB collections for auth, user activity, watchlists, recommendations, and API analytics.

## Step 9: Security

### Implemented

- bcrypt password hashing
- JWT access tokens
- refresh token rotation
- Helmet
- CORS with credentials
- rate limiting
- input validation
- Mongo sanitize
- protected routes
- admin role checks

### Interview Questions

- What is XSS?
- What is CSRF?
- What is rate limiting?
- Why use validation on both frontend and backend?

### Best Practices

- Treat frontend validation as user experience only.
- Backend validation is the real security layer.
- Use different secrets for different token types.

### Common Mistakes

- Depending only on frontend route protection.
- Not rotating refresh tokens.
- Logging secrets or tokens.

### Resume Talking Point

Hardened the API using layered security controls including JWT auth, refresh-token revocation, request validation, secure headers, CORS, and rate limiting.

## Step 10: Deployment

### Environment Variables

Copy `server/.env.example` to `server/.env` locally. On Render/Railway, add the same keys in the dashboard.

### MongoDB Atlas Setup

1. Create a MongoDB Atlas project.
2. Create a free or paid cluster.
3. Create a database user.
4. Allow your backend host IP or use `0.0.0.0/0` temporarily for testing.
5. Copy the connection string into `MONGO_URI`.

### Backend Deployment

Use Render or Railway:

- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`
- Add all environment variables.

### Frontend Deployment

Use Vercel:

- Build command: `npm run build`
- Output directory: `build`
- Add `REACT_APP_API_URL=https://your-backend-url.com/api`

### Interview Questions

- Why deploy frontend and backend separately?
- What are environment variables?
- How do CORS settings change in production?

### Best Practices

- Never commit `.env`.
- Use production URLs in CORS.
- Test health endpoint after deploy.

### Common Mistakes

- Forgetting `credentials: true` for refresh cookies.
- Using localhost URLs in production.
- Not setting secure cookie settings for deployed HTTPS apps.

### Resume Talking Point

Prepared the MERN application for split deployment using Vercel, Render/Railway, MongoDB Atlas, and environment-based configuration.

