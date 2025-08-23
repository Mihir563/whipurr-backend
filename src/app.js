const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const commentRoutes = require('./routes/commentRoutes');
const { notFound, errorHandler } = require('./middlewares/errorMiddleware');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => { res.send('Hello World!'); });

// Routes
app.use('/auth', authRoutes);
app.use('/posts', postRoutes); // all protected inside file
app.use('/comments', commentRoutes);

// Legacy compatibility mounts for '/post'
app.use('/post', postRoutes);

// Error handlers
app.use(notFound);
app.use(errorHandler);

module.exports = app;
