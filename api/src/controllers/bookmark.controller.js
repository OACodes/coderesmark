import {
    getAllUserBookmarks,
    createBookmark,
    searchBookmarks,
    updateBookmark,
    deleteBookmark,
} from '../services/bookmark.service.js';
import { validateBookmarkInput, validateBookmarkUpdateInput } from '../utils/validateBookmark.js';

const getAllUserBookmarksController = async (req, res, next) => {
    try {
        const bookmarks = await getAllUserBookmarks(req.user.userId);
        res.status(200).json({ success: true, data: bookmarks });
    } catch (error) {
        next(error);
    }
};

const createBookmarkController = async (req, res, next) => {
    try {
        const validated = validateBookmarkInput(req.body);
        const bookmark = await createBookmark({ userId: req.user.userId, ...validated });
        res.status(201).json({ success: true, data: bookmark });
    } catch (error) {
        next(error);
    }
};

const searchBookmarksController = async (req, res, next) => {
    try {
        const { q } = req.query;
        const bookmarks = await searchBookmarks(req.user.userId, q);
        res.status(200).json({ success: true, data: bookmarks });
    } catch (error) {
        next(error);
    }
};

const updateBookmarkController = async (req, res, next) => {
    try {
        const validated = validateBookmarkUpdateInput(req.body);
        const bookmark = await updateBookmark(req.params.id, req.user.userId, validated);
        res.status(200).json({ success: true, data: bookmark });
    } catch (error) {
        next(error);
    }
};

const deleteBookmarkController = async (req, res, next) => {
    try {
        const bookmark = await deleteBookmark(req.params.id, req.user.userId);
        res.status(200).json({ success: true, message: 'Bookmark deleted', data: bookmark });
    } catch (error) {
        next(error);
    }
};

export {
    getAllUserBookmarksController,
    createBookmarkController,
    searchBookmarksController,
    updateBookmarkController,
    deleteBookmarkController,
};