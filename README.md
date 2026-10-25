# Netflix GPT

React movie discovery app with a Node.js API for authentication, movie catalog access, and recommendations.

## Requirements

- Node.js 20 or newer
- npm
- A TMDB API key or read access token for movie data
- An OpenAI API key is optional. Without it, search returns TMDB results matching the entered request.

## Configure

Copy `.env.example` to `.env`, then add a TMDB credential. Keep provider credentials in server variables; never use a `REACT_APP_` prefix for secrets. `ACCESS_TOKEN_SECRET` should be a unique random value of at least 32 characters in production. Set `CLIENT_ORIGIN` to the deployed frontend origin and use HTTPS in production.

User accounts are stored in `server/data/users.json` by default. Set `DATA_DIR` to a persistent, private directory when deploying. This file is created on first signup and is ignored by Git.

## Run the full app

```sh
npm install
npm run dev
```

This starts the React frontend at http://localhost:3000 and the API at http://localhost:5000. Set `API_PORT` if the backend needs another port; `PORT` remains available to configure the frontend. `npm start` runs only the frontend; `npm run server:dev` runs only the API. For production, build the frontend with `npm run build` and run the API with `npm run server:start`.

The API health endpoint is `GET http://localhost:5000/api/health`. If TMDB is not configured, the API and frontend still start, and movie endpoints return a configuration error.

## API

- `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `POST /api/auth/refresh`
- `GET /api/profile/me`
- `GET /api/movies/now-playing`, `GET /api/movies/popular`, `GET /api/movies/:id/videos`
- `POST /api/ai/recommend` with `{ "prompt": "..." }`
