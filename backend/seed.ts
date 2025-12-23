import { db } from './src/firebase';

const Category = {
    HOME: 'Home',
    FASHION: 'Fashion',
    BEAUTY: 'Beauty',
    STATIONERY: 'Stationery'
};

const PRODUCTS: any[] = [
    {
        id: 'blush-ceramic-vase',
        title: 'Blush Ceramic Vase',
        price_cents: 4500,
        excerpt: 'A handcrafted ceramic vase with a matte blush finish. Perfect for dried flowers or minimal arrangements. Adds a soft touch to any shelf.',
        category: Category.HOME,
        image: 'https://f005.backblazeb2.com/file/printeregg/uploads/547269a1bc53620c4d43e35f001ea33f.png',
        images: [
            'https://f005.backblazeb2.com/file/printeregg/uploads/547269a1bc53620c4d43e35f001ea33f.png',
            'https://f005.backblazeb2.com/file/printeregg/uploads/8dcb58c39335445592712521f9bd8db9.png',
            'https://f005.backblazeb2.com/file/printeregg/uploads/43d6867bc8f506d76d52f63ee24edb7d.png'
        ],
        color: 'bg-pastel-pink',
        textColor: 'text-rose-500',
        status: 'published',
        kind: 'product',
        is_available: 1,
        sort_order: 1
    },
    {
        id: 'cloud-soft-throw',
        title: 'Cloud Soft Throw',
        price_cents: 8900,
        excerpt: 'Woven from ethically sourced organic cotton. This throw blanket is as light as a cloud and provides warmth without the weight.',
        category: Category.HOME,
        image: 'https://f005.backblazeb2.com/file/printeregg/uploads/388eead62d77675811038cd8da1030d7.png',
        images: [
            'https://f005.backblazeb2.com/file/printeregg/uploads/388eead62d77675811038cd8da1030d7.png',
            'https://f005.backblazeb2.com/file/printeregg/uploads/fc5b3dadc9ed370b9a0f4c7ca6a74543.png',
            'https://f005.backblazeb2.com/file/printeregg/uploads/79a85d49e42083fdeece824f189e691c.png'
        ],
        color: 'bg-pastel-blue',
        textColor: 'text-blue-500',
        status: 'published',
        kind: 'product',
        is_available: 1,
        sort_order: 2
    },
    {
        id: 'mint-facial-roller',
        title: 'Mint Facial Roller',
        price_cents: 2400,
        excerpt: 'Real jade stone facial roller to soothe skin and reduce puffiness. Kept cool, it refreshes your morning routine instantly.',
        category: Category.BEAUTY,
        image: 'https://f005.backblazeb2.com/file/printeregg/uploads/d73ffa9f244adfc08697883063b50d54.png',
        color: 'bg-pastel-green',
        textColor: 'text-green-600',
        status: 'published',
        kind: 'product',
        is_available: 1,
        sort_order: 3
    },
    {
        id: 'lemon-zest-journal',
        title: 'Lemon Zest Journal',
        price_cents: 1800,
        excerpt: 'A hardcover journal with 200 pages of premium cream paper. The lemon yellow cover inspires bright ideas and positivity.',
        category: Category.STATIONERY,
        image: 'https://f005.backblazeb2.com/file/printeregg/uploads/045a8d375e106d146f9a4edb609068e9.png',
        color: 'bg-pastel-yellow',
        textColor: 'text-yellow-600',
        status: 'published',
        kind: 'product',
        is_available: 1,
        sort_order: 4
    },
    {
        id: 'lavender-silk-scarf',
        title: 'Lavender Silk Scarf',
        price_cents: 5500,
        excerpt: 'Pure silk scarf with a delicate lavender hue. Versatile enough to be worn around the neck, in hair, or on a bag.',
        category: Category.FASHION,
        image: 'https://f005.backblazeb2.com/file/printeregg/uploads/6996338b22950f2cb231ee6d19825610.png',
        color: 'bg-pastel-purple',
        textColor: 'text-purple-600',
        status: 'published',
        kind: 'product',
        is_available: 1,
        sort_order: 5
    },
    {
        id: 'peach-soy-candle',
        title: 'Peach Soy Candle',
        price_cents: 3200,
        excerpt: 'Hand-poured soy wax candle with notes of fresh peach, vanilla, and light florals. Burns clean for up to 40 hours.',
        category: Category.HOME,
        image: 'https://f005.backblazeb2.com/file/printeregg/uploads/9ad4aec0a33e6ca852828650d3ee0971.png',
        color: 'bg-orange-100',
        textColor: 'text-orange-500',
        status: 'published',
        kind: 'product',
        is_available: 1,
        sort_order: 6
    }
];

const BLOG_POSTS = [
    {
        id: 'embracing-slow-living-in-a-fast-world',
        title: "Embracing Slow Living in a Fast World",
        summary: "Discover how to cultivate calm in your daily routine through mindful decoration and soft hues.",
        image: "https://f005.backblazeb2.com/file/printeregg/uploads/01722fb4ff4a7c9eea7c1f33b6f3efa0.png",
        published_at: "2023-10-12T10:00:00Z",
        blog_handle: "news",
        status: "published",
        author: "Pastel Team"
    },
    {
        id: 'the-psychology-of-pastel-colors',
        title: "The Psychology of Pastel Colors",
        summary: "Why do soft pinks and baby blues make us feel safe? We explore the color theory behind our palette.",
        image: "https://f005.backblazeb2.com/file/printeregg/uploads/b6f638614de8fdb85c36511ea88e45e7.png",
        published_at: "2023-09-28T10:00:00Z",
        blog_handle: "news",
        status: "published",
        author: "Pastel Team"
    },
    {
        id: 'autumn-decor-trends-warm-and-muted',
        title: "Autumn Decor Trends: Warm & Muted",
        summary: "Transitioning your space for the cozy season without losing the light and airy feel.",
        image: "https://f005.backblazeb2.com/file/printeregg/uploads/4557321d2eb0c50cd277327cb6dbbe29.png",
        published_at: "2023-09-15T10:00:00Z",
        blog_handle: "news",
        status: "published",
        author: "Pastel Team"
    },
    {
        id: 'a-sunday-morning-routine',
        title: "A Sunday Morning Routine",
        summary: "From brewing the perfect cup of tea to journaling your intentions for the week ahead.",
        image: "https://f005.backblazeb2.com/file/printeregg/uploads/a6f99ff93b0a967c3f5f4c8a88caecd0.png",
        published_at: "2023-09-02T10:00:00Z",
        blog_handle: "news",
        status: "published",
        author: "Pastel Team"
    }
];

async function seed() {
    console.log('🌱 Starting seeding process...');

    try {
        // 1. Seed Blog
        console.log('Seeding blogs...');
        await db.collection('blogs').doc('news').set({
            id: 'news',
            handle: 'news',
            title: 'News & Stories',
            comment_policy: 'open'
        });

        // 2. Seed Articles
        console.log('Seeding articles...');
        for (const post of BLOG_POSTS) {
            const { id, ...data } = post;
            await db.collection('articles').doc(id).set({
                ...data,
                slug: id,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            });
        }

        // 3. Seed Products (Artifacts)
        console.log('Seeding products...');
        for (const product of PRODUCTS) {
            const { id, ...data } = product;
            await db.collection('artifacts').doc(id).set({
                ...data,
                id,
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            });
        }

        // 4. Seed Collections
        console.log('Seeding collections...');
        const categories = Object.values(Category);
        for (let i = 0; i < categories.length; i++) {
            const cat = categories[i];
            if (typeof cat === 'string') {
                const handle = cat.toLowerCase();
                await db.collection('collections').doc(handle).set({
                    id: handle,
                    handle: handle,
                    title: cat,
                    sort_order: i + 1
                });
            }
        }

        console.log('✅ Seeding completed successfully!');
    } catch (error) {
        console.error('❌ Seeding failed:', error);
    } finally {
        process.exit(0);
    }
}

seed();
