import express from 'express';
import connectToDatabase from './config/db.js';
import seedSystemCategories from './config/seed.js';
import authRouter from './routes/auth.routes.js';
import errorMiddleware from './middleware/error.middleware.js';
import categoryRouter from './routes/category.routes.js';
import bookmarkRouter from './routes/bookmark.routes.js';

const app = express();

// Initialize database connection (non-blocking)
// In production, server.js will await this before starting
export const initializeDatabase = async () => {
    await connectToDatabase();
    await seedSystemCategories();
};

// express built in middlerware
// handles json data sent in requests and API Calls
app.use(express.json());
// helps process form data from html forms in simple format
app.use(express.urlencoded({ extended: false }));


app.use('/api/v1/auth', authRouter);
app.use('/api/v1/category', categoryRouter);
app.use('/api/v1/bookmarks', bookmarkRouter);

app.use(errorMiddleware);

app.get('/health', (req, res) => {
    res.send('CodeResMark Server is running!');
});

export default app;