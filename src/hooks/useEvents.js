import { useState, useEffect, useCallback } from 'react';
import apiService from '../services/apiService';
import { TICKETMASTER_DISCOVERY, getApiKey } from '../constants/api';
import storage from '../utils/asyncStorage';

const CACHE_KEY = 'last_events_search';

export const useEvents = (keyword = '', city = '') => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(0);

  // Load cached results on mount
  useEffect(() => {
    const loadCached = async () => {
      const cached = await storage.getItem(CACHE_KEY);
      if (cached && cached.events) {
        setEvents(cached.events);
      }
    };
    loadCached();
  }, []);

  const searchEvents = useCallback(async (searchKeyword, searchCity, pageNum = 0) => {
    if (!searchKeyword && !searchCity) {
      setEvents([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const params = {
        apikey: getApiKey(),
        size: 20,
        page: pageNum,
      };

      if (searchKeyword) {
        params.keyword = searchKeyword;
      }
      if (searchCity) {
        params.city = searchCity;
      }

      // Use full Ticketmaster Discovery URL
      const url = `https://app.ticketmaster.com/discovery/v2${TICKETMASTER_DISCOVERY}`;
      
      // Build and log the full URL with parameters
      const queryString = new URLSearchParams(params).toString();
      const fullApiUrl = `${url}?${queryString}`;
      console.log('[useEvents] Full API Call URL:', fullApiUrl);
      console.log('[useEvents] Search Parameters:', { keyword: searchKeyword, city: searchCity, page: pageNum });
      
      const response = await apiService.get(url, params);

      const newEvents = response._embedded?.events || [];
      
      if (pageNum === 0) {
        setEvents(newEvents);
        // Cache results
        await storage.setItem(CACHE_KEY, { events: newEvents, keyword: searchKeyword, city: searchCity });
      } else {
        setEvents((prev) => [...prev, ...newEvents]);
      }

      // Check if there are more pages
      const totalPages = response.page?.totalPages || 0;
      setHasMore(pageNum < totalPages - 1);
      setPage(pageNum);
    } catch (err) {
      setError(err.message);
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMore = useCallback(() => {
    if (!loading && hasMore && (keyword || city)) {
      searchEvents(keyword, city, page + 1);
    }
  }, [loading, hasMore, keyword, city, page, searchEvents]);

  return {
    events,
    loading,
    error,
    hasMore,
    searchEvents,
    loadMore,
  };
};

