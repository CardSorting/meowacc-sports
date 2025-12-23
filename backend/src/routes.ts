import { Router, Request, Response, NextFunction } from 'express';
import { db } from './firebase';

import { auth } from './firebase';

const router = Router();
import multer from 'multer';
import { uploadFile } from './b2';
import * as printful from './printful';

const upload = multer({ storage: multer.memoryStorage() });

// --- Types ---
// Updated to reflect Firestore document structure (denormalized)
interface Artifact {
    id: string;
    title: string;
    subtitle?: string;
    category?: string;
    status: 'draft' | 'published' | 'archived';
    kind: 'artifact' | 'edition' | 'product';
    excerpt?: string;
    body_html?: string;
    body_md?: string;

    // Commerce
    is_available: number; // 0 or 1
    shop_url?: string;
    price_cents?: number;
    currency?: string;
    sku?: string;
    inventory_count?: number;

    // Ordering
    sort_order: number;
    published_at?: string;
    created_at?: string;
    updated_at?: string;

    metadata_json?: string;

    // Denormalized Data
    media?: any[]; // Array of media objects
    tags?: string[];

    // Collections
    collections?: string[]; // Array of collection handles
}

interface Collection {
    id: string; // usually handle
    handle: string;
    title: string;
    description?: string;
    image?: any;
    sort_order?: number;
    rule_set?: any; // For smart collections later
}

interface Blog {
    id: string; // handle
    handle: string;
    title: string;
    comment_policy?: 'open' | 'closed' | 'moderated';
}

// Re-using/Extending Post for Articles
interface Article {
    slug: string; // id
    blog_handle: string;
    title: string;
    author?: string;
    body_html?: string;
    summary?: string;
    published_at?: string;
    created_at?: string;
    tags?: string[];
    image?: any;
    status: 'draft' | 'published';
}

interface Page {
    handle: string; // id
    title: string;
    body_html?: string;
    created_at?: string;
    updated_at?: string;
    status: 'draft' | 'published';
}

interface Menu {
    handle: string; // id e.g. 'main-menu', 'footer'
    title: string;
    items: MenuItem[];
}

interface MenuItem {
    title: string;
    url?: string;
    type?: 'page' | 'collection' | 'blog' | 'http';
    items?: MenuItem[]; // Nested
}

// --- Middleware ---

interface Metafield {
    id: string; // auto-generated
    owner_resource: 'artifact' | 'product' | 'collection' | 'article' | 'page' | 'shop';
    owner_id: string; // id or handle of the owner
    namespace: string;
    key: string;
    value: any;
    type: 'string' | 'integer' | 'json' | 'boolean';
    description?: string;
    created_at?: string;
    updated_at?: string;
}

interface Redirect {
    id: string; // auto-generated or path
    path: string; // incoming path e.g. /old-product
    target: string; // destination e.g. /products/new-product
    created_at?: string;
}

interface Asset {
    id: string; // filename or auto-generated
    key: string; // "theme.scss" or "images/logo.png"
    public_url: string;
    content_type: string;
    size?: number;
    created_at?: string;
    updated_at?: string;
}

// --- Middleware ---

const adminAuth = async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.header('Authorization');
    const adminToken = req.header('X-Admin-Token');
    const secret = process.env.ADMIN_SECRET || 'changeme';

    // 1. Check Firebase Auth (Bearer Token)
    if (authHeader && authHeader.startsWith('Bearer ')) {
        const idToken = authHeader.split('Bearer ')[1];
        try {
            await auth.verifyIdToken(idToken);
            // Optional: Check if user is admin via custom claims or UID whitelist
            // (req as any).user = decodedToken;
            return next();
        } catch (error) {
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
        let query = db.collection('artifacts').where('status', '==', status);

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
        if (limitVal > 0) query = query.limit(limitVal);
        if (offsetVal > 0) query = query.offset(offsetVal);

        const snapshot = await query.get();
        const artifacts = snapshot.docs.map(doc => doc.data());

        res.json(artifacts);
    } catch (err: any) {
        console.error('Error fetching artifacts:', err);
        res.status(500).json({ error: err.message });
    }
});

// GET /api/products (alias)
router.get('/api/products', async (req, res) => {
    const { status = 'published', limit = 50, offset = 0 } = req.query;
    try {
        let query = db.collection('artifacts')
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
    } catch (err: any) {
        console.error('Error fetching products:', err);
        res.status(500).json({ error: err.message });
    }
});

// GET /api/artifacts/:id
router.get('/api/artifacts/:id', async (req, res) => {
    try {
        const doc = await db.collection('artifacts').doc(req.params.id).get();
        if (!doc.exists) {
            return res.status(404).json({ error: 'Not found' });
        }
        res.json(doc.data());
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// --- Collections Public ---
router.get('/api/collections', async (req, res) => {
    try {
        const snapshot = await db.collection('collections').orderBy('sort_order', 'asc').get();
        const collections = snapshot.docs.map(doc => doc.data());
        res.json(collections);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/api/collections/:handle', async (req, res) => {
    try {
        const doc = await db.collection('collections').doc(req.params.handle).get();
        if (!doc.exists) return res.status(404).json({ error: 'Not found' });
        res.json(doc.data());
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// --- Blogs & Articles Public ---
router.get('/api/blogs', async (req, res) => {
    try {
        const snapshot = await db.collection('blogs').get();
        const blogs = snapshot.docs.map(doc => doc.data());
        res.json(blogs);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/api/blogs/:handle', async (req, res) => {
    try {
        const doc = await db.collection('blogs').doc(req.params.handle).get();
        if (!doc.exists) return res.status(404).json({ error: 'Not found' });

        // Fetch recent articles for this blog? Or client does separate call?
        // Let's just return blog meta.
        res.json(doc.data());
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/api/blogs/:handle/articles', async (req, res) => {
    const { status = 'published', limit = 20, offset = 0 } = req.query;
    try {
        let query = db.collection('articles')
            .where('blog_handle', '==', req.params.handle)
            .where('status', '==', status)
            .orderBy('published_at', 'desc');

        const limitVal = Math.min(Number(limit), 100);
        const offsetVal = Number(offset);
        if (limitVal > 0) query = query.limit(limitVal);
        if (offsetVal > 0) query = query.offset(offsetVal);

        const snapshot = await query.get();
        const articles = snapshot.docs.map(doc => doc.data());
        res.json(articles);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/api/articles/:slug', async (req, res) => {
    try {
        const doc = await db.collection('articles').doc(req.params.slug).get();
        if (!doc.exists) return res.status(404).json({ error: 'Not found' });
        res.json(doc.data());
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// Legacy posts endpoint (redirect/alias to default blog?)
// For now, let's keep it but maybe it querie 'articles' without blog filter
router.get('/api/posts', async (req, res) => {
    const { status = 'published', limit = 20, offset = 0 } = req.query;
    try {
        // Query 'articles' collection instead of 'posts'
        let query = db.collection('articles')
            .where('status', '==', status)
            .orderBy('published_at', 'desc');

        const limitVal = Math.min(Number(limit), 100);
        const offsetVal = Number(offset);
        query = query.limit(limitVal).offset(offsetVal);

        const snapshot = await query.get();
        const posts = snapshot.docs.map(doc => doc.data());
        res.json(posts);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// --- Pages Public ---
router.get('/api/pages/:handle', async (req, res) => {
    try {
        const doc = await db.collection('pages').doc(req.params.handle).get();
        if (!doc.exists) return res.status(404).json({ error: 'Not found' });
        res.json(doc.data());
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// --- Menus Public ---
router.get('/api/menus/:handle', async (req, res) => {
    try {
        const doc = await db.collection('menus').doc(req.params.handle).get();
        if (!doc.exists) return res.status(404).json({ error: 'Not found' });
        res.json(doc.data());
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});
router.get('/api/menus', async (req, res) => {
    try {
        const snapshot = await db.collection('menus').get();
        const menus = snapshot.docs.map(doc => doc.data());
        res.json(menus);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});


// --- Tags ---
router.get('/api/tags', async (req, res) => {
    try {
        const snapshot = await db.collection('tags').orderBy('label', 'asc').get();
        const tags = snapshot.docs.map(doc => doc.data());
        res.json(tags);
    } catch (err: any) {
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
        const result = await uploadFile(buffer, mimetype, originalname);

        // Store asset metadata in Firestore
        const asset: Asset = {
            id: originalname, // Or generate a unique ID
            key: originalname,
            public_url: result.url,
            content_type: mimetype,
            size: req.file.size,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };

        // Use set with merge true or overwrite? Let's overwrite/create.
        // We might want to use a UUID for the doc ID to allow duplicates of same name?
        // Shopify uses ID, but Key (filename) is often unique per theme asset.
        // Let's use auto-generated ID for the doc, but query by key? 
        // Or just use filename as ID for simplicity if we don't allow duplicate filenames.
        // B2 uploadFile returns a URL.

        // Let's use a composite ID or just random ID
        const assetRef = db.collection('assets').doc();
        await assetRef.set({ ...asset, id: assetRef.id });

        res.json({ ...result, asset_id: assetRef.id });
    } catch (err: any) {
        console.error('Upload error:', err);
        res.status(500).json({ error: err.message });
    }
});


// POST /admin/artifacts
router.post('/admin/artifacts', adminAuth, async (req, res) => {
    const data = req.body;
    const { id } = data;

    if (!id) return res.status(400).json({ error: 'ID is required' });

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
        await db.collection('artifacts').doc(id).set(artifact);
        res.status(201).json({ id, message: 'Created' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /admin/artifacts/:id
router.put('/admin/artifacts/:id', adminAuth, async (req, res) => {
    const { id } = req.params;
    const data = req.body;
    delete data.id; // protect ID

    try {
        const docRef = db.collection('artifacts').doc(id);
        const doc = await docRef.get();
        if (!doc.exists) return res.status(404).json({ error: 'Not found' });

        await docRef.update({
            ...data,
            updated_at: new Date().toISOString()
        });
        res.json({ message: 'Updated' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /admin/artifacts/:id
router.delete('/admin/artifacts/:id', adminAuth, async (req, res) => {
    const { id } = req.params;
    try {
        await db.collection('artifacts').doc(id).delete();
        res.json({ message: 'Deleted' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// --- Admin Collections ---
router.post('/admin/collections', adminAuth, async (req, res) => {
    const data = req.body;
    const { handle } = data; // use handle as ID

    if (!handle) return res.status(400).json({ error: 'Handle is required' });

    const collection = {
        sort_order: 0,
        ...data,
        id: handle
    };

    try {
        await db.collection('collections').doc(handle).set(collection);
        res.status(201).json({ handle, message: 'Created' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/admin/collections/:handle', adminAuth, async (req, res) => {
    const { handle } = req.params;
    const data = req.body;
    delete data.handle;
    delete data.id;

    try {
        await db.collection('collections').doc(handle).update(data);
        res.json({ message: 'Updated' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/admin/collections/:handle', adminAuth, async (req, res) => {
    try {
        await db.collection('collections').doc(req.params.handle).delete();
        res.json({ message: 'Deleted' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// --- Admin Blogs ---
router.post('/admin/blogs', adminAuth, async (req, res) => {
    const data = req.body;
    const { handle } = data;
    if (!handle) return res.status(400).json({ error: 'Handle is required' });

    try {
        await db.collection('blogs').doc(handle).set({ ...data, id: handle });
        res.status(201).json({ handle, message: 'Created' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});
router.put('/admin/blogs/:handle', adminAuth, async (req, res) => {
    try {
        await db.collection('blogs').doc(req.params.handle).update(req.body);
        res.json({ message: 'Updated' });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
});
router.delete('/admin/blogs/:handle', adminAuth, async (req, res) => {
    try {
        await db.collection('blogs').doc(req.params.handle).delete();
        res.json({ message: 'Deleted' });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
});

// --- Admin Articles (formerly Posts) ---
router.post('/admin/articles', adminAuth, async (req, res) => {
    const data = req.body;
    const { slug } = data; // use slug as ID
    if (!slug) return res.status(400).json({ error: 'Slug is required' });

    const article = {
        status: 'draft',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        blog_handle: 'news', // default
        ...data
    };

    try {
        await db.collection('articles').doc(slug).set(article);
        res.status(201).json({ slug, message: 'Created' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// Alias for old test scripts
router.post('/admin/posts', adminAuth, async (req, res) => {
    // redirect to articles logic
    const data = req.body;
    const { slug } = data;
    if (!slug) return res.status(400).json({ error: 'Slug is required' });

    const article = {
        status: 'draft',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        blog_handle: 'news',
        ...data
    };
    try {
        await db.collection('articles').doc(slug).set(article);
        res.status(201).json({ slug, message: 'Created' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});


router.put('/admin/articles/:slug', adminAuth, async (req, res) => {
    const { slug } = req.params;
    const data = req.body;
    delete data.slug;

    try {
        const docRef = db.collection('articles').doc(slug);
        const doc = await docRef.get();
        if (!doc.exists) return res.status(404).json({ error: 'Not found' });

        await docRef.update({
            ...data,
            updated_at: new Date().toISOString()
        });
        res.json({ message: 'Updated' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/admin/articles/:slug', adminAuth, async (req, res) => {
    const { slug } = req.params;
    try {
        await db.collection('articles').doc(slug).delete();
        res.json({ message: 'Deleted' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// --- Admin Pages ---
router.post('/admin/pages', adminAuth, async (req, res) => {
    const { handle, ...data } = req.body;
    if (!handle) return res.status(400).json({ error: 'Handle required' });
    try {
        await db.collection('pages').doc(handle).set({
            handle,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            status: 'draft',
            ...data
        });
        res.status(201).json({ handle, message: 'Created' });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
});
router.put('/admin/pages/:handle', adminAuth, async (req, res) => {
    try {
        await db.collection('pages').doc(req.params.handle).update({
            ...req.body,
            updated_at: new Date().toISOString()
        });
        res.json({ message: 'Updated' });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
});
router.delete('/admin/pages/:handle', adminAuth, async (req, res) => {
    try {
        await db.collection('pages').doc(req.params.handle).delete();
        res.json({ message: 'Deleted' });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
});


// --- Admin Menus ---
router.post('/admin/menus', adminAuth, async (req, res) => {
    const { handle, ...data } = req.body;
    if (!handle) return res.status(400).json({ error: 'Handle required' });
    try {
        await db.collection('menus').doc(handle).set({ handle, ...data });
        res.status(201).json({ handle, message: 'Created' });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
});

router.put('/admin/menus/:handle', adminAuth, async (req, res) => {
    try {
        await db.collection('menus').doc(req.params.handle).update(req.body);
        res.json({ message: 'Updated' });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
});

router.delete('/admin/menus/:handle', adminAuth, async (req, res) => {
    try {
        await db.collection('menus').doc(req.params.handle).delete();
        res.json({ message: 'Deleted' });
    } catch (err: any) { res.status(500).json({ error: err.message }); }
});

// --- Admin Metafields ---
router.post('/admin/metafields', adminAuth, async (req, res) => {
    // Expected: owner_resource, owner_id, namespace, key, value, type
    const data = req.body;
    // Basic validation
    if (!data.owner_resource || !data.owner_id || !data.namespace || !data.key) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        const docRef = db.collection('metafields').doc(); // auto-id
        const metafield = {
            id: docRef.id,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            ...data
        };
        await docRef.set(metafield);
        res.status(201).json(metafield);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/admin/metafields', adminAuth, async (req, res) => {
    const { owner_resource, owner_id, namespace, key } = req.query;
    try {
        let query: FirebaseFirestore.Query = db.collection('metafields');
        if (owner_resource) query = query.where('owner_resource', '==', owner_resource);
        if (owner_id) query = query.where('owner_id', '==', owner_id); // owner_id is string
        if (namespace) query = query.where('namespace', '==', namespace);
        if (key) query = query.where('key', '==', key);

        const snapshot = await query.get();
        const metafields = snapshot.docs.map(doc => doc.data());
        res.json(metafields);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/admin/metafields/:id', adminAuth, async (req, res) => {
    const { id } = req.params;
    try {
        await db.collection('metafields').doc(id).update({
            ...req.body,
            updated_at: new Date().toISOString()
        });
        res.json({ message: 'Updated' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/admin/metafields/:id', adminAuth, async (req, res) => {
    try {
        await db.collection('metafields').doc(req.params.id).delete();
        res.json({ message: 'Deleted' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// --- Admin Redirects ---
router.post('/admin/redirects', adminAuth, async (req, res) => {
    const { path, target } = req.body;
    if (!path || !target) return res.status(400).json({ error: 'Missing path or target' });

    try {
        // We can use path as key or auto id. 
        // Using auto ID allows multiple redirects for same path from different times?
        // No, path should be unique.
        // Let's check uniqueness or use path as ID (encoded).
        // Let's use auto ID but query for uniqueness.

        const existing = await db.collection('redirects').where('path', '==', path).get();
        if (!existing.empty) {
            return res.status(409).json({ error: 'Redirect for this path already exists' });
        }

        const docRef = db.collection('redirects').doc();
        const redirect = {
            id: docRef.id,
            path,
            target,
            created_at: new Date().toISOString()
        };
        await docRef.set(redirect);
        res.status(201).json(redirect);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/admin/redirects', adminAuth, async (req, res) => {
    try {
        const snapshot = await db.collection('redirects').orderBy('path', 'asc').get();
        const redirects = snapshot.docs.map(doc => doc.data());
        res.json(redirects);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/admin/redirects/:id', adminAuth, async (req, res) => {
    // Only target usually changes
    try {
        await db.collection('redirects').doc(req.params.id).update(req.body);
        res.json({ message: 'Updated' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/admin/redirects/:id', adminAuth, async (req, res) => {
    try {
        await db.collection('redirects').doc(req.params.id).delete();
        res.json({ message: 'Deleted' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// --- Admin Assets ---
router.get('/admin/assets', adminAuth, async (req, res) => {
    try {
        const snapshot = await db.collection('assets').orderBy('created_at', 'desc').get();
        const assets = snapshot.docs.map(doc => doc.data());
        res.json(assets);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/admin/assets/:id', adminAuth, async (req, res) => {
    try {
        // We should delete from B2 as well, but for now just removing from DB
        await db.collection('assets').doc(req.params.id).delete();
        res.json({ message: 'Deleted' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// --- Admin Products (Dedicated) ---
router.get('/admin/products', adminAuth, async (req, res) => {
    const { status, collection, limit = 50, offset = 0 } = req.query;
    try {
        let query = db.collection('artifacts').where('kind', '==', 'product');

        if (status) {
            query = query.where('status', '==', status);
        }
        if (collection) {
            query = query.where('collections', 'array-contains', collection);
        }

        query = query.orderBy('created_at', 'desc');

        const limitVal = Math.min(Number(limit), 250);
        const offsetVal = Number(offset);
        if (limitVal > 0) query = query.limit(limitVal);
        if (offsetVal > 0) query = query.offset(offsetVal);

        const snapshot = await query.get();
        const products = snapshot.docs.map(doc => doc.data());
        res.json(products);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

router.post('/admin/products', adminAuth, async (req, res) => {
    const data = req.body;
    const { id } = data; // use id or generate one

    if (!id) return res.status(400).json({ error: 'Product ID/Handle is required' });

    const now = new Date().toISOString();
    const product = {
        status: 'draft',
        kind: 'product',
        is_available: 0,
        sort_order: 0,
        created_at: now,
        updated_at: now,
        media: [],
        tags: [],
        collections: [],
        ...data,
        id // ensure id is consistent
    };

    if (product.status === 'published' && !product.published_at) {
        product.published_at = now;
    }

    try {
        await db.collection('artifacts').doc(id).set(product);
        res.status(201).json(product);
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/admin/products/:id', adminAuth, async (req, res) => {
    try {
        const doc = await db.collection('artifacts').doc(req.params.id).get();
        if (!doc.exists || doc.data()?.kind !== 'product') {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(doc.data());
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

router.put('/admin/products/:id', adminAuth, async (req, res) => {
    const { id } = req.params;
    const data = req.body;
    delete data.id;
    delete data.kind; // prevent changing kind

    try {
        const docRef = db.collection('artifacts').doc(id);
        const doc = await docRef.get();
        if (!doc.exists || doc.data()?.kind !== 'product') {
            return res.status(404).json({ error: 'Product not found' });
        }

        const oldData = doc.data();
        const now = new Date().toISOString();
        const updates: any = {
            ...data,
            updated_at: now
        };

        // Publishing logic
        if (data.status === 'published' && oldData?.status !== 'published' && !data.published_at) {
            updates.published_at = now;
        }

        await docRef.update(updates);
        res.json({ message: 'Product updated', id });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

router.delete('/admin/products/:id', adminAuth, async (req, res) => {
    const { id } = req.params;
    try {
        const docRef = db.collection('artifacts').doc(id);
        const doc = await docRef.get();
        if (!doc.exists || doc.data()?.kind !== 'product') {
            return res.status(404).json({ error: 'Product not found' });
        }
        await docRef.delete();
        res.json({ message: 'Product deleted' });
    } catch (err: any) {
        res.status(500).json({ error: err.message });
    }
});

// --- Admin Printful Integration ---

// Helper to handle Printful API errors
const handlePrintfulError = (err: any, res: Response) => {
    if (err.name === 'PrintfulApiException') {
        res.status(err.statusCode).json({
            error: err.message,
            code: err.code,
            errors: err.errors
        });
    } else {
        res.status(500).json({ error: err.message || 'Internal server error' });
    }
};

// GET /admin/printful/products - List sync products
router.get('/admin/printful/products', adminAuth, async (req, res) => {
    const { limit = 20, offset = 0 } = req.query;
    try {
        const response = await printful.getSyncProducts(Number(limit), Number(offset));
        // Return in format compatible with frontend: { data: [...], paging: {...} }
        res.json({
            data: response.result || [],
            paging: response.paging
        });
    } catch (err: any) {
        handlePrintfulError(err, res);
    }
});

// GET /admin/printful/products/:id - Get specific sync product
router.get('/admin/printful/products/:id', adminAuth, async (req, res) => {
    try {
        const response = await printful.getSyncProduct(req.params.id);
        res.json(response.result || response);
    } catch (err: any) {
        handlePrintfulError(err, res);
    }
});

// GET /admin/printful/variants/:sync_product_id - Get variants for a sync product
router.get('/admin/printful/variants/:sync_product_id', adminAuth, async (req, res) => {
    try {
        const response = await printful.getSyncVariants(req.params.sync_product_id);
        res.json({
            data: response.result || [],
            paging: response.paging
        });
    } catch (err: any) {
        handlePrintfulError(err, res);
    }
});

// GET /admin/printful/catalog/products - Get catalog products (templates)
router.get('/admin/printful/catalog/products', adminAuth, async (req, res) => {
    const { limit = 20, offset = 0, category_id } = req.query;
    try {
        const response = await printful.getCatalogProducts(
            Number(limit),
            Number(offset),
            category_id ? Number(category_id) : undefined
        );
        res.json({
            data: response.result || [],
            paging: response.paging
        });
    } catch (err: any) {
        handlePrintfulError(err, res);
    }
});

// GET /admin/printful/catalog/products/:id - Get specific catalog product
router.get('/admin/printful/catalog/products/:id', adminAuth, async (req, res) => {
    try {
        const response = await printful.getCatalogProduct(Number(req.params.id));
        res.json(response.result || response);
    } catch (err: any) {
        handlePrintfulError(err, res);
    }
});

// GET /admin/printful/catalog/variants/:product_id - Get variants for a catalog product
router.get('/admin/printful/catalog/variants/:product_id', adminAuth, async (req, res) => {
    try {
        const response = await printful.getCatalogVariants(Number(req.params.product_id));
        res.json({
            data: response.result || [],
            paging: response.paging
        });
    } catch (err: any) {
        handlePrintfulError(err, res);
    }
});

// POST /admin/printful/sync-product - Create a new sync product
router.post('/admin/printful/sync-product', adminAuth, async (req, res) => {
    try {
        const response = await printful.createSyncProduct(req.body);
        res.status(201).json(response.result || response);
    } catch (err: any) {
        handlePrintfulError(err, res);
    }
});

// PUT /admin/printful/sync/:id - Update a sync product
router.put('/admin/printful/sync/:id', adminAuth, async (req, res) => {
    try {
        const response = await printful.updateSyncProduct(req.params.id, req.body);
        res.json(response.result || response);
    } catch (err: any) {
        handlePrintfulError(err, res);
    }
});

// DELETE /admin/printful/sync/:id - Delete a sync product
router.delete('/admin/printful/sync/:id', adminAuth, async (req, res) => {
    try {
        const response = await printful.deleteSyncProduct(req.params.id);
        res.json({ message: 'Deleted successfully', data: response.result || response });
    } catch (err: any) {
        handlePrintfulError(err, res);
    }
});

// GET /admin/printful/store - Get store information
router.get('/admin/printful/store', adminAuth, async (req, res) => {
    try {
        const response = await printful.getStoreInfo();
        res.json(response.result || response);
    } catch (err: any) {
        handlePrintfulError(err, res);
    }
});

// GET /admin/printful/orders - Get orders
router.get('/admin/printful/orders', adminAuth, async (req, res) => {
    const { limit = 20, offset = 0, status } = req.query;
    try {
        const response = await printful.getOrders(Number(limit), Number(offset), status as string | undefined);
        res.json({
            data: response.result || [],
            paging: response.paging
        });
    } catch (err: any) {
        handlePrintfulError(err, res);
    }
});

// GET /admin/printful/orders/:id - Get specific order
router.get('/admin/printful/orders/:id', adminAuth, async (req, res) => {
    try {
        const response = await printful.getOrder(Number(req.params.id));
        res.json(response.result || response);
    } catch (err: any) {
        handlePrintfulError(err, res);
    }
});

// POST /admin/printful/sync - Sync a Printful product to the store (existing endpoint)
router.post('/admin/printful/sync', adminAuth, async (req, res) => {
    const { printful_id } = req.body;
    if (!printful_id) return res.status(400).json({ error: 'Printful Product ID required' });

    try {
        // 1. Fetch details from Printful
        const pfProductResponse: any = await printful.getSyncProduct(printful_id);
        // API v2 returns { code, result, ... } structure
        const pfProduct = pfProductResponse.result || pfProductResponse.data || pfProductResponse;

        if (!pfProduct) {
            return res.status(404).json({ error: 'Printful product not found' });
        }

        // 2. Map to Artifact
        const id = pfProduct.external_id || `pf-${pfProduct.id}`;
        const now = new Date().toISOString();

        // Basic mapping
        const product: Artifact = {
            id,
            title: pfProduct.name,
            kind: 'product',
            status: 'draft', // sync as draft by default
            media: pfProduct.thumbnail_url ? [{ type: 'image', url: pfProduct.thumbnail_url }] : [],
            metadata_json: JSON.stringify({
                printful_id: pfProduct.id,
                printful_external_id: pfProduct.external_id,
                variants_count: pfProduct.variants_count
            }),
            created_at: now,
            updated_at: now,
            sort_order: 0,
            is_available: 1
        };

        // 3. Save to Firestore
        await db.collection('artifacts').doc(id).set(product);

        res.status(201).json({
            message: 'Synced successfully',
            id,
            product
        });
    } catch (err: any) {
        console.error('Printful Sync Error:', err);
        handlePrintfulError(err, res);
    }
});

export default router;
