import React from 'react';

interface SkeletonLoaderProps {
    type?: 'table' | 'card' | 'text' | 'list';
    rows?: number;
}

const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({ type = 'text', rows = 3 }) => {
    if (type === 'table') {
        return (
            <div className="animate-pulse">
                <div className="space-y-4">
                    {[...Array(rows)].map((_, i) => (
                        <div key={i} className="flex items-center gap-4">
                            <div className="h-12 bg-gray-200 rounded flex-1"></div>
                            <div className="h-12 bg-gray-200 rounded w-32"></div>
                            <div className="h-12 bg-gray-200 rounded w-24"></div>
                            <div className="h-12 bg-gray-200 rounded w-20"></div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (type === 'card') {
        return (
            <div className="animate-pulse">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[...Array(rows)].map((_, i) => (
                        <div key={i} className="bg-white rounded-lg border border-gray-200 p-6">
                            <div className="h-48 bg-gray-200 rounded-lg mb-4"></div>
                            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                        </div>
                    ))}
                </div>
            </div>
        );
    }

    if (type === 'list') {
        return (
            <div className="animate-pulse space-y-3">
                {[...Array(rows)].map((_, i) => (
                    <div key={i} className="flex items-center gap-4 p-4 bg-white rounded-lg border border-gray-200">
                        <div className="h-12 w-12 bg-gray-200 rounded"></div>
                        <div className="flex-1 space-y-2">
                            <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                        </div>
                        <div className="h-8 bg-gray-200 rounded w-20"></div>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div className="animate-pulse space-y-2">
            {[...Array(rows)].map((_, i) => (
                <div
                    key={i}
                    className="h-4 bg-gray-200 rounded"
                    style={{ width: i === rows - 1 ? '60%' : '100%' }}
                ></div>
            ))}
        </div>
    );
};

export default SkeletonLoader;

