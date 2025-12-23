"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const firebase_1 = require("./firebase");
const firebase_2 = require("./firebase");
const router = (0, express_1.Router)();
const multer_1 = __importDefault(require("multer"));
const b2_1 = require("./b2");
const upload = (0, multer_1.default)({ storage: multer_1.default.memoryStorage() });
// --- Middleware ---
const adminAuth = async (req, res, next) => {
    const authHeader = req.header('Authorization');
    const adminToken = req.header('X-Admin-Token');
    const secret = process.env.ADMIN_SECRET || 'changeme';
    // 1. Check Firebase Auth (Bearer Token)
    if (authHeader && authHeader.startsWith('Bearer ')) {
        const idToken = authHeader.split('Bearer ')[1];
        try {
            const decodedToken = await firebase_2.auth.verifyIdToken(idToken);
            // Optional: Check if user is admin via custom claims or UID whitelist
            // (req as any).user = decodedToken;
            return next();
        }
        catch (error) {
            console.error('Firebase Auth verification failed:', error);
            // Fall through to check fallback check or fail
        }
    }
    // 2. Fallback: Simple Secret (Migration/Dev Support)
    if (adminToken === secret) {
        return next();
    }
    res.status(401).json({ error: 'Unauthorized' });
};
// --- Public Routes ---
// GET /api/artifacts
router.get('/api/artifacts', async (req, res) => {
    const { status = 'published', kind, tag, collection, limit = 50, offset = 0 } = req.query;
    try {
        let query = firebase_1.db.collection('artifacts').where('status', '==', status);
        if (kind) {
            query = query.where('kind', '==', kind);
        }
        if (tag) {
            query = query.where('tags', 'array-contains', tag);
        }
        if (collection) {
            query = query.where('collections', 'array-contains', collection);
        }
        // Ordering
        // Note: Firestore requires composite indexes for complex sorting with filters.
        query = query.orderBy('sort_order', 'asc').orderBy('published_at', 'desc');
        // Pagination
        const limitVal = Math.min(Number(limit), 100);
        const offsetVal = Number(offset);
        if (limitVal > 0)
            query = query.limit(limitVal);
        if (offsetVal > 0)
            query = query.offset(offsetVal);
        const snapshot = await query.get();
        const artifacts = snapshot.docs.map(doc => doc.data());
        res.json(artifacts);
    }
    catch (err) {
        console.error('Error fetching artifacts:', err);
        res.status(500).json({ error: err.message });
    }
});
// GET /api/products (alias)
router.get('/api/products', async (req, res) => {
    const { status = 'published', limit = 50, offset = 0 } = req.query;
    try {
        let query = firebase_1.db.collection('artifacts')
            .where('kind', '==', 'product')
            .where('status', '==', status)
            .orderBy('sort_order', 'asc')
            .orderBy('published_at', 'desc');
        const limitVal = Math.min(Number(limit), 100);
        const offsetVal = Number(offset);
        query = query.limit(limitVal).offset(offsetVal);
        const snapshot = await query.get();
        const products = snapshot.docs.map(doc => doc.data());
        res.json(products);
    }
    catch (err) {
        console.error('Error fetching products:', err);
        res.status(500).json({ error: err.message });
    }
});
// GET /api/artifacts/:id
router.get('/api/artifacts/:id', async (req, res) => {
    try {
        const doc = await firebase_1.db.collection('artifacts').doc(req.params.id).get();
        if (!doc.exists) {
            return res.status(404).json({ error: 'Not found' });
        }
        res.json(doc.data());
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// --- Collections Public ---
router.get('/api/collections', async (req, res) => {
    try {
        const snapshot = await firebase_1.db.collection('collections').orderBy('sort_order', 'asc').get();
        const collections = snapshot.docs.map(doc => doc.data());
        res.json(collections);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.get('/api/collections/:handle', async (req, res) => {
    try {
        const doc = await firebase_1.db.collection('collections').doc(req.params.handle).get();
        if (!doc.exists)
            return res.status(404).json({ error: 'Not found' });
        res.json(doc.data());
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// --- Blogs & Articles Public ---
router.get('/api/blogs', async (req, res) => {
    try {
        const snapshot = await firebase_1.db.collection('blogs').get();
        const blogs = snapshot.docs.map(doc => doc.data());
        res.json(blogs);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.get('/api/blogs/:handle', async (req, res) => {
    try {
        const doc = await firebase_1.db.collection('blogs').doc(req.params.handle).get();
        if (!doc.exists)
            return res.status(404).json({ error: 'Not found' });
        // Fetch recent articles for this blog? Or client does separate call?
        // Let's just return blog meta.
        res.json(doc.data());
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.get('/api/blogs/:handle/articles', async (req, res) => {
    const { status = 'published', limit = 20, offset = 0 } = req.query;
    try {
        let query = firebase_1.db.collection('articles')
            .where('blog_handle', '==', req.params.handle)
            .where('status', '==', status)
            .orderBy('published_at', 'desc');
        const limitVal = Math.min(Number(limit), 100);
        const offsetVal = Number(offset);
        if (limitVal > 0)
            query = query.limit(limitVal);
        if (offsetVal > 0)
            query = query.offset(offsetVal);
        const snapshot = await query.get();
        const articles = snapshot.docs.map(doc => doc.data());
        res.json(articles);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.get('/api/articles/:slug', async (req, res) => {
    try {
        const doc = await firebase_1.db.collection('articles').doc(req.params.slug).get();
        if (!doc.exists)
            return res.status(404).json({ error: 'Not found' });
        res.json(doc.data());
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Legacy posts endpoint (redirect/alias to default blog?)
// For now, let's keep it but maybe it querie 'articles' without blog filter
router.get('/api/posts', async (req, res) => {
    const { status = 'published', limit = 20, offset = 0 } = req.query;
    try {
        // Query 'articles' collection instead of 'posts'
        let query = firebase_1.db.collection('articles')
            .where('status', '==', status)
            .orderBy('published_at', 'desc');
        const limitVal = Math.min(Number(limit), 100);
        const offsetVal = Number(offset);
        query = query.limit(limitVal).offset(offsetVal);
        const snapshot = await query.get();
        const posts = snapshot.docs.map(doc => doc.data());
        res.json(posts);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// --- Pages Public ---
router.get('/api/pages/:handle', async (req, res) => {
    try {
        const doc = await firebase_1.db.collection('pages').doc(req.params.handle).get();
        if (!doc.exists)
            return res.status(404).json({ error: 'Not found' });
        res.json(doc.data());
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// --- Menus Public ---
router.get('/api/menus/:handle', async (req, res) => {
    try {
        const doc = await firebase_1.db.collection('menus').doc(req.params.handle).get();
        if (!doc.exists)
            return res.status(404).json({ error: 'Not found' });
        res.json(doc.data());
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.get('/api/menus', async (req, res) => {
    try {
        const snapshot = await firebase_1.db.collection('menus').get();
        const menus = snapshot.docs.map(doc => doc.data());
        res.json(menus);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// --- Tags ---
router.get('/api/tags', async (req, res) => {
    try {
        const snapshot = await firebase_1.db.collection('tags').orderBy('label', 'asc').get();
        const tags = snapshot.docs.map(doc => doc.data());
        res.json(tags);
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// --- Admin Routes ---
// POST /admin/upload
router.post('/admin/upload', adminAuth, upload.single('file'), async (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }
    try {
        const { buffer, mimetype, originalname } = req.file;
        const result = await (0, b2_1.uploadFile)(buffer, mimetype, originalname);
        res.json(result);
    }
    catch (err) {
        console.error('Upload error:', err);
        res.status(500).json({ error: err.message });
    }
});
// POST /admin/artifacts
router.post('/admin/artifacts', adminAuth, async (req, res) => {
    const data = req.body;
    const { id } = data;
    if (!id)
        return res.status(400).json({ error: 'ID is required' });
    // Defaults
    const artifact = {
        status: 'draft',
        kind: 'artifact',
        is_available: 0,
        sort_order: 0,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        media: [],
        tags: [],
        collections: [],
        ...data
    };
    if (artifact.status === 'published' && !artifact.published_at) {
        artifact.published_at = artifact.created_at;
    }
    try {
        await firebase_1.db.collection('artifacts').doc(id).set(artifact);
        res.status(201).json({ id, message: 'Created' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// PUT /admin/artifacts/:id
router.put('/admin/artifacts/:id', adminAuth, async (req, res) => {
    const { id } = req.params;
    const data = req.body;
    delete data.id; // protect ID
    try {
        const docRef = firebase_1.db.collection('artifacts').doc(id);
        const doc = await docRef.get();
        if (!doc.exists)
            return res.status(404).json({ error: 'Not found' });
        await docRef.update({
            ...data,
            updated_at: new Date().toISOString()
        });
        res.json({ message: 'Updated' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// DELETE /admin/artifacts/:id
router.delete('/admin/artifacts/:id', adminAuth, async (req, res) => {
    const { id } = req.params;
    try {
        await firebase_1.db.collection('artifacts').doc(id).delete();
        res.json({ message: 'Deleted' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// --- Admin Collections ---
router.post('/admin/collections', adminAuth, async (req, res) => {
    const data = req.body;
    const { handle } = data; // use handle as ID
    if (!handle)
        return res.status(400).json({ error: 'Handle is required' });
    const collection = {
        sort_order: 0,
        ...data,
        id: handle
    };
    try {
        await firebase_1.db.collection('collections').doc(handle).set(collection);
        res.status(201).json({ handle, message: 'Created' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.put('/admin/collections/:handle', adminAuth, async (req, res) => {
    const { handle } = req.params;
    const data = req.body;
    delete data.handle;
    delete data.id;
    try {
        await firebase_1.db.collection('collections').doc(handle).update(data);
        res.json({ message: 'Updated' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.delete('/admin/collections/:handle', adminAuth, async (req, res) => {
    try {
        await firebase_1.db.collection('collections').doc(req.params.handle).delete();
        res.json({ message: 'Deleted' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// --- Admin Blogs ---
router.post('/admin/blogs', adminAuth, async (req, res) => {
    const data = req.body;
    const { handle } = data;
    if (!handle)
        return res.status(400).json({ error: 'Handle is required' });
    try {
        await firebase_1.db.collection('blogs').doc(handle).set({ ...data, id: handle });
        res.status(201).json({ handle, message: 'Created' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.put('/admin/blogs/:handle', adminAuth, async (req, res) => {
    try {
        await firebase_1.db.collection('blogs').doc(req.params.handle).update(req.body);
        res.json({ message: 'Updated' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.delete('/admin/blogs/:handle', adminAuth, async (req, res) => {
    try {
        await firebase_1.db.collection('blogs').doc(req.params.handle).delete();
        res.json({ message: 'Deleted' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// --- Admin Articles (formerly Posts) ---
router.post('/admin/articles', adminAuth, async (req, res) => {
    const data = req.body;
    const { slug } = data; // use slug as ID
    if (!slug)
        return res.status(400).json({ error: 'Slug is required' });
    const article = {
        status: 'draft',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        blog_handle: 'news', // default
        ...data
    };
    try {
        await firebase_1.db.collection('articles').doc(slug).set(article);
        res.status(201).json({ slug, message: 'Created' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// Alias for old test scripts
router.post('/admin/posts', adminAuth, async (req, res) => {
    // redirect to articles logic
    const data = req.body;
    const { slug } = data;
    if (!slug)
        return res.status(400).json({ error: 'Slug is required' });
    const article = {
        status: 'draft',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        blog_handle: 'news',
        ...data
    };
    try {
        await firebase_1.db.collection('articles').doc(slug).set(article);
        res.status(201).json({ slug, message: 'Created' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.put('/admin/articles/:slug', adminAuth, async (req, res) => {
    const { slug } = req.params;
    const data = req.body;
    delete data.slug;
    try {
        const docRef = firebase_1.db.collection('articles').doc(slug);
        const doc = await docRef.get();
        if (!doc.exists)
            return res.status(404).json({ error: 'Not found' });
        await docRef.update({
            ...data,
            updated_at: new Date().toISOString()
        });
        res.json({ message: 'Updated' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.delete('/admin/articles/:slug', adminAuth, async (req, res) => {
    const { slug } = req.params;
    try {
        await firebase_1.db.collection('articles').doc(slug).delete();
        res.json({ message: 'Deleted' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// --- Admin Pages ---
router.post('/admin/pages', adminAuth, async (req, res) => {
    const { handle, ...data } = req.body;
    if (!handle)
        return res.status(400).json({ error: 'Handle required' });
    try {
        await firebase_1.db.collection('pages').doc(handle).set({
            handle,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            status: 'draft',
            ...data
        });
        res.status(201).json({ handle, message: 'Created' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.put('/admin/pages/:handle', adminAuth, async (req, res) => {
    try {
        await firebase_1.db.collection('pages').doc(req.params.handle).update({
            ...req.body,
            updated_at: new Date().toISOString()
        });
        res.json({ message: 'Updated' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.delete('/admin/pages/:handle', adminAuth, async (req, res) => {
    try {
        await firebase_1.db.collection('pages').doc(req.params.handle).delete();
        res.json({ message: 'Deleted' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
// --- Admin Menus ---
router.post('/admin/menus', adminAuth, async (req, res) => {
    const { handle, ...data } = req.body;
    if (!handle)
        return res.status(400).json({ error: 'Handle required' });
    try {
        await firebase_1.db.collection('menus').doc(handle).set({ handle, ...data });
        res.status(201).json({ handle, message: 'Created' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.put('/admin/menus/:handle', adminAuth, async (req, res) => {
    try {
        await firebase_1.db.collection('menus').doc(req.params.handle).update(req.body);
        res.json({ message: 'Updated' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
router.delete('/admin/menus/:handle', adminAuth, async (req, res) => {
    try {
        await firebase_1.db.collection('menus').doc(req.params.handle).delete();
        res.json({ message: 'Deleted' });
    }
    catch (err) {
        res.status(500).json({ error: err.message });
    }
});
exports.default = router;
