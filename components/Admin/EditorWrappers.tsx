import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ArtifactEditor from './ArtifactEditor';
import PostEditor from './PostEditor';
import { api } from '../../services/api';
import { Product, Post } from '../../types';

export const ArtifactEditorPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [artifact, setArtifact] = useState<Product | null>(null);
    const [loading, setLoading] = useState(!!id);

    useEffect(() => {
        if (id) {
            api.get(`/admin/artifacts/${id}`) // This maps to GET /api/artifacts/:id public really, but works
                .then(data => setArtifact(data))
                .catch(err => alert(err))
                .finally(() => setLoading(false));
            // Note: If using public ID fetch, it's fine. 
        }
    }, [id]);

    const handleSave = () => {
        navigate('/admin/artifacts');
    };

    const handleCancel = () => {
        navigate('/admin/artifacts');
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-gray-500">Loading product...</div>
            </div>
        );
    }

    // If new (no id), artifact is null, which is correct for editor
    return <ArtifactEditor artifact={artifact} onSave={handleSave} onCancel={handleCancel} />;
};

export const PostEditorPage: React.FC = () => {
    const { slug } = useParams<{ slug: string }>();
    const navigate = useNavigate();
    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState(!!slug);

    useEffect(() => {
        if (slug) {
            api.get(`/api/posts/${slug}`)
                .then(data => setPost(data))
                .catch(err => alert(err))
                .finally(() => setLoading(false));
        }
    }, [slug]);

    const handleSave = () => {
        navigate('/admin/posts');
    };

    const handleCancel = () => {
        navigate('/admin/posts');
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-12">
                <div className="text-gray-500">Loading post...</div>
            </div>
        );
    }

    return <PostEditor post={post} onSave={handleSave} onCancel={handleCancel} />;
};
