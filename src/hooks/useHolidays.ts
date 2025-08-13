import { useEffect, useState } from 'react';

export const useHolidays = (year: number) => {
    const [holidays, setHolidays] = useState<any[]>([]);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<Error | null>(null);

    const load = async (y: number) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch(`https://api.dryg.net/dagar/v2.1/${y}`);
            const data = await response.json();
            setHolidays(data?.dagar || []);
        } catch (e: any) {
            setError(e);
            setHolidays([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        load(year);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [year]);

    return { holidays, loading, error, reload: () => load(year) };
};


