import { Router } from 'express';
import {
    getAllUserBookmarksController,
    createBookmarkController,
    searchBookmarksController,
    updateBookmarkController,
    deleteBookmarkController,
} from '../controllers/bookmark.controller.js';
import verifyJWT from '../middleware/auth.middleware.js';

const bookmarkRouter = Router();

// Apply authentication middleware to all routes
bookmarkRouter.use(verifyJWT);

// GET /api/v1/bookmarks/ - List all user's bookmarks (most recent first, capped at 100)
bookmarkRouter.get('/', getAllUserBookmarksController);

// POST /api/v1/bookmarks/ - Create a new bookmark (with dedup)
bookmarkRouter.post('/', createBookmarkController);

// GET /api/v1/bookmarks/search?q=... - Full-text search (capped at 50)
bookmarkRouter.get('/search', searchBookmarksController);

// PATCH /api/v1/bookmarks/:id - Update whitelisted fields (title, tags, category, favicon)
bookmarkRouter.patch('/:id', updateBookmarkController);

// DELETE /api/v1/bookmarks/:id - Delete user's bookmark
bookmarkRouter.delete('/:id', deleteBookmarkController);

export default bookmarkRouter;