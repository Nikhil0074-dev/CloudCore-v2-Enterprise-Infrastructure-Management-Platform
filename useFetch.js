import { useState, useEffect, useCallback } from "react";
import api from "../api/axiosClient";

/**
 * useFetch — data fetching hook with loading/error state and manual refetch.
 *
 * @param {string} url          - API endpoint
 * @param {object} [params]     - Query params
 * @param {boolean} [immediate] - Fetch on mount (default true)
 *
 * @example
 *   const { data, loading, error, refetch } = useFetch("/tickets/my");
 */
const useFetch = (url, params = {}, immediate = true) => {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(immediate);
  const [error,   setError]   = useState(null);

  const fetch = useCallback(
    async (overrideParams = {}) => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(url, { params: { ...params, ...overrideParams } });
        setData(res.data);
      } catch (err) {
        setError(err.response?.data?.message || "An error occurred");
      } finally {
        setLoading(false);
      }
    },
    [url, JSON.stringify(params)] // eslint-disable-line
  );

  useEffect(() => {
    if (immediate) fetch();
  }, [fetch, immediate]);

  return { data, loading, error, refetch: fetch };
};

export default useFetch;
