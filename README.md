# Backend (Express + MongoDB)

This backend follows a clean, modular structure under `src/`.

## Structure

```
src/
  config/
    database.js
    env.js
    logger.js
  models/
    User.js
    Post.js
    Comment.js
  controllers/
    authController.js
    postController.js
    commentController.js
  services/
    mailService.js
    authService.js
  routes/
    authRoutes.js
    postRoutes.js
    commentRoutes.js
  middlewares/
    authMiddleware.js
    errorMiddleware.js
  utils/
    jwt.js
    hash.js
    validator.js
  jobs/
    notificationJob.js
  app.js
  server.js

tests/
  auth.test.js
  post.test.js
```

## Run

- Dev: `npm run dev`
- Prod: `npm start`

Environment variables (in `.env`):
- `PORT` (default 2000)
- `MONGO_URI`
- `JWT_SECRET`

## Notes

- Routes preserve existing API paths. Both `/posts/*` and legacy `/post/*` endpoints are available.
- Mongoose models are co-located under `src/models`.
