'use client';

import { useState, useCallback } from 'react';
import type { WrappedData } from '@/types';

interface UseWrappedDataOptions {
    year: number;
}

/**
 * Hook for fetching and managing wrapped data.
 * TODO: Implement actual API call to fetch wrapped data.
 */
export function useWrappedData({ year }: UseWrappedDataOptions) {
    const [data, setData] = useState<WrappedData | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const fetchWrappedData = useCallback(async () => {
        setLoading(true);
        setError(null);

        try {
            // TODO: Replace with actual API call
            // const res = await fetch(`/api/wrapped/${year}`);
            // const data = await res.json();
            // setData(data);

            // Placeholder: simulate loading
            await new Promise((resolve) => setTimeout(resolve, 1000));
            setData(null); // No data yet
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to fetch data');
        } finally {
            setLoading(false);
        }
    }, [year]);

    return { data, loading, error, fetchWrappedData };
}
