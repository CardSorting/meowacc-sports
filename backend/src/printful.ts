import dotenv from 'dotenv';
dotenv.config();

const PRINTFUL_API_URL = 'https://api.printful.com/v2';
const API_KEY = process.env.PRINTFUL_API_KEY;

// Type definitions for Printful API v2 responses
export interface PrintfulSyncProduct {
    id: string;
    external_id?: string;
    name: string;
    variants: number;
    synced: number;
    thumbnail_url: string;
}

export interface PrintfulSyncVariant {
    id: string;
    external_id?: string;
    sync_product_id: string;
    name: string;
    synced: boolean;
    variant_id: number;
    retail_price: string;
    currency: string;
    product: {
        variant_id: number;
        product_id: number;
        name: string;
        image: string;
    };
}

export interface PrintfulApiResponse<T> {
    code: number;
    result: T;
    paging?: {
        total: number;
        offset: number;
        limit: number;
    };
}

export interface PrintfulApiError {
    code: number;
    result: string | {
        message?: string;
        errors?: Array<{ field?: string; message: string }>;
    };
}

export class PrintfulApiException extends Error {
    constructor(
        public statusCode: number,
        public code: number,
        message: string,
        public errors?: Array<{ field?: string; message: string }>
    ) {
        super(message);
        this.name = 'PrintfulApiException';
    }
}

/**
 * Makes a request to the Printful API v2.
 * Uses Bearer token authentication and handles errors according to API v2 standards.
 */
async function printfulRequest<T>(endpoint: string, method: string = 'GET', body?: any): Promise<PrintfulApiResponse<T>> {
    if (!API_KEY || API_KEY === 'your_printful_api_key_here') {
        throw new Error('Printful API Key is not configured. Please set PRINTFUL_API_KEY environment variable.');
    }

    try {
        const response = await fetch(`${PRINTFUL_API_URL}${endpoint}`, {
            method,
            headers: {
                'Authorization': `Bearer ${API_KEY}`,
                'Content-Type': 'application/json',
                'User-Agent': 'Meowacc-Sports-Backend/1.0',
            },
            body: body ? JSON.stringify(body) : undefined,
        });

        const responseData: any = await response.json().catch(() => ({}));

        if (!response.ok) {
            const error = responseData as PrintfulApiError;
            const errorMessage = typeof error.result === 'string' 
                ? error.result 
                : (error.result as any)?.message || `API error: ${response.status}`;
            const errors = typeof error.result === 'object' && (error.result as any)?.errors 
                ? (error.result as any).errors 
                : undefined;

            throw new PrintfulApiException(
                response.status,
                error.code || response.status,
                errorMessage,
                errors
            );
        }

        return responseData as PrintfulApiResponse<T>;
    } catch (error) {
        if (error instanceof PrintfulApiException) {
            throw error;
        }
        // Handle network errors or other unexpected errors
        throw new Error(`Printful API request failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
}

/**
 * Fetch a list of sync products from Printful.
 * Returns the full API response including paging information.
 */
export async function getSyncProducts(limit: number = 20, offset: number = 0): Promise<PrintfulApiResponse<PrintfulSyncProduct[]>> {
    const response = await printfulRequest<PrintfulSyncProduct[]>(`/sync-products?limit=${limit}&offset=${offset}`);
    return response;
}

/**
 * Fetch a single sync product with its variants.
 */
export async function getSyncProduct(id: string): Promise<any> {
    const response = await printfulRequest(`/sync-products/${id}`);
    return response;
}

/**
 * Fetch variants for a sync product.
 */
export async function getSyncVariants(syncProductId: string): Promise<PrintfulApiResponse<PrintfulSyncVariant[]>> {
    const response = await printfulRequest<PrintfulSyncVariant[]>(`/sync-products/${syncProductId}/sync-variants`);
    return response;
}

/**
 * Fetch catalog products (templates).
 * Supports filtering by category_id.
 */
export async function getCatalogProducts(limit: number = 20, offset: number = 0, categoryId?: number): Promise<PrintfulApiResponse<any[]>> {
    let endpoint = `/catalog-products?limit=${limit}&offset=${offset}`;
    if (categoryId) {
        endpoint += `&category_id=${categoryId}`;
    }
    const response = await printfulRequest<any[]>(endpoint);
    return response;
}

/**
 * Fetch a single catalog product.
 */
export async function getCatalogProduct(id: number): Promise<PrintfulApiResponse<any>> {
    const response = await printfulRequest(`/catalog-products/${id}`);
    return response;
}

/**
 * Fetch variants for a catalog product.
 */
export async function getCatalogVariants(productId: number): Promise<PrintfulApiResponse<any[]>> {
    const response = await printfulRequest<any[]>(`/catalog-products/${productId}/variants`);
    return response;
}

/**
 * Create a new sync product.
 */
export async function createSyncProduct(productData: any): Promise<PrintfulApiResponse<any>> {
    const response = await printfulRequest('/sync-products', 'POST', productData);
    return response;
}

/**
 * Update a sync product.
 */
export async function updateSyncProduct(id: string, productData: any): Promise<PrintfulApiResponse<any>> {
    const response = await printfulRequest(`/sync-products/${id}`, 'PUT', productData);
    return response;
}

/**
 * Delete a sync product.
 */
export async function deleteSyncProduct(id: string): Promise<PrintfulApiResponse<any>> {
    const response = await printfulRequest(`/sync-products/${id}`, 'DELETE');
    return response;
}

/**
 * Get store information.
 */
export async function getStoreInfo(): Promise<PrintfulApiResponse<any>> {
    const response = await printfulRequest('/store');
    return response;
}

/**
 * Get orders with optional status filter.
 */
export async function getOrders(limit: number = 20, offset: number = 0, status?: string): Promise<PrintfulApiResponse<any[]>> {
    let endpoint = `/orders?limit=${limit}&offset=${offset}`;
    if (status) {
        endpoint += `&status=${status}`;
    }
    const response = await printfulRequest<any[]>(endpoint);
    return response;
}

/**
 * Get a single order by ID.
 */
export async function getOrder(id: number): Promise<PrintfulApiResponse<any>> {
    const response = await printfulRequest(`/orders/${id}`);
    return response;
}
