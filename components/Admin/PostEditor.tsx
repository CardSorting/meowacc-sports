import React, { useState } from 'react';
import { api } from '../../services/api';
import Breadcrumbs from './Breadcrumbs';

interface PostEditorProps {
    post?: any;
    onSave: () => void;
    onCancel: () => void;
}

const PostEditor: React.FC<PostEditorProps> = ({ post, onSave, onCancel }) => {
    const [formData, setFormData] = useState({
        slug: post?.slug || '',
        title: post?.title || '',
        subtitle: post?.subtitle || '',
        status: post?.status || 'draft',
        excerpt: post?.excerpt || '',
        body_md: post?.body_md || '',
        published_at: post?.published_at || new Date().toISOString()
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (post) {
                // Update logic for Posts (API needs PUT support ideally, simplified here)
                // Note: Our plan didn't strictly specify PUT /admin/posts/:slug but route exists? 
                // Let's assume for now we might need to add it or just create new.
                alert("Update post not fully implemented in frontend yet, but backend has basic support.");
            } else {
                await api.post('/admin/posts', formData);
            }
            onSave();
        } catch (err: any) {
            alert(`Error saving: ${err.message}`);
        }
    };

    return (
        <div>
            <Breadcrumbs items={[
                { label: 'Posts', path: '/admin/posts' },
                { label: post ? 'Edit Post' : 'New Post' }
            ]} />
            
            <div className="mb-6">
                <h1 className="text-2xl font-semibold text-gray-900 mb-1">{post ? 'Edit Post' : 'New Post'}</h1>
                <p className="text-sm text-gray-500">Create or update a blog post</p>
            </div>

            <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Slug <span className="text-red-500">*</span>
                            </label>
                            <input
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none font-mono text-sm"
                                value={formData.slug}
                                onChange={e => setFormData({ ...formData, slug: e.target.value })}
                                disabled={!!post}
                                placeholder="my-post-slug"
                                required
                            />
                            <p className="mt-1 text-xs text-gray-500">URL-friendly identifier</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Status
                            </label>
                            <select
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none"
                                value={formData.status}
                                onChange={e => setFormData({ ...formData, status: e.target.value })}
                            >
                                <option value="draft">Draft</option>
                                <option value="published">Published</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Title <span className="text-red-500">*</span>
                        </label>
                        <input
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none"
                            value={formData.title}
                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                            placeholder="Enter post title..."
                            required
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Subtitle
                        </label>
                        <input
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none"
                            value={formData.subtitle || ''}
                            onChange={e => setFormData({ ...formData, subtitle: e.target.value })}
                            placeholder="Enter post subtitle..."
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Excerpt
                        </label>
                        <textarea
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none"
                            value={formData.excerpt || ''}
                            onChange={e => setFormData({ ...formData, excerpt: e.target.value })}
                            placeholder="Brief description of the post..."
                            rows={3}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Content (Markdown)
                        </label>
                        <textarea
                            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gray-900 focus:border-gray-900 outline-none font-mono text-sm"
                            value={formData.body_md}
                            onChange={e => setFormData({ ...formData, body_md: e.target.value })}
                            placeholder="Write your post content in Markdown..."
                            rows={20}
                        />
                        <p className="mt-1 text-xs text-gray-500">Supports Markdown formatting</p>
                    </div>

                    <div className="flex justify-end gap-3 pt-6 border-t border-gray-200">
                        <button
                            type="button"
                            onClick={onCancel}
                            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors font-medium text-sm"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors font-medium text-sm shadow-sm"
                        >
                            {post ? 'Save' : 'Create Post'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default PostEditor;
