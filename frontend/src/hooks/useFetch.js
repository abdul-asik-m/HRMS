import { useCallback, useEffect, useState } from "react";

export default function useFetch(service, params = {}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const paramsKey = JSON.stringify(params);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const result = await service.getAll(JSON.parse(paramsKey));
      setData(result);
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [service, paramsKey]);

  useEffect(() => {
    let ignore = false;

    const loadData = async () => {
      try {
        const result = await service.getAll(JSON.parse(paramsKey));

        if (!ignore) {
          setData(result);
          setError(null);
        }
      } catch (err) {
        if (!ignore) {
          setError(err);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      ignore = true;
    };
  }, [service, paramsKey]);

  return {
    data,
    loading,
    error,
    reload: fetchData,
  };
}
