import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbItem {
    label: string;
    path?: string;
}

interface BreadcrumbsProps {
    items?: BreadcrumbItem[];
}

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items }) => {
    const location = useLocation();
    
    // Auto-generate breadcrumbs from path if not provided
    const generateBreadcrumbs = (): BreadcrumbItem[] => {
        if (items) return items;
        
        const paths = location.pathname.split('/').filter(Boolean);
        const breadcrumbs: BreadcrumbItem[] = [{ label: 'Home', path: '/admin' }];
        
        let currentPath = '';
        paths.forEach((path, index) => {
            currentPath += `/${path}`;
            const label = path
                .split('-')
                .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                .join(' ');
            
            // Don't add link for current page
            if (index === paths.length - 1) {
                breadcrumbs.push({ label });
            } else {
                breadcrumbs.push({ label, path: currentPath });
            }
        });
        
        return breadcrumbs;
    };

    const breadcrumbs = generateBreadcrumbs();

    return (
        <nav className="flex items-center gap-2 text-sm mb-6">
            <Link to="/admin" className="text-gray-500 hover:text-gray-900 transition-colors">
                <Home size={16} />
            </Link>
            {breadcrumbs.map((item, index) => (
                <React.Fragment key={index}>
                    <ChevronRight size={16} className="text-gray-400" />
                    {item.path && index < breadcrumbs.length - 1 ? (
                        <Link
                            to={item.path}
                            className="text-gray-500 hover:text-gray-900 transition-colors"
                        >
                            {item.label}
                        </Link>
                    ) : (
                        <span className="text-gray-900 font-medium">{item.label}</span>
                    )}
                </React.Fragment>
            ))}
        </nav>
    );
};

export default Breadcrumbs;

