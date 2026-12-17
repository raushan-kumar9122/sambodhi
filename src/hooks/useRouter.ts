import { useCallback, useEffect, useState } from 'react';
import { ROUTE_CATALOG } from '../data/navigation';

export interface RouteLocation {
  pathname: string;
  search: string;
  hash: string;
}

function getNormalizedLocation(): RouteLocation {
  const rawPath = window.location.pathname || '/';
  const normalizedPath =
    rawPath.length > 1 && rawPath.endsWith('/') ? rawPath.slice(0, -1) : rawPath;

  return {
    pathname: ROUTE_CATALOG[normalizedPath] ? normalizedPath : '/',
    search: window.location.search || '',
    hash: window.location.hash || '',
  };
}

export function useRouter() {
  const [location, setLocation] = useState<RouteLocation>(() => getNormalizedLocation());

  useEffect(() => {
    const handlePopState = () => {
      setLocation(getNormalizedLocation());
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((href: string) => {
    if (!href.startsWith('/')) {
      return;
    }

    const [pathAndSearch, hashPart] = href.split('#');
    const [pathPart, searchPart] = (pathAndSearch || '/').split('?');
    const nextPath = pathPart || '/';
    const nextSearch = searchPart ? `?${searchPart}` : '';
    const nextHash = hashPart ? `#${hashPart}` : '';
    const nextUrl = `${nextPath}${nextSearch}${nextHash}`;

    try {
      if (
        window.location.pathname !== nextPath ||
        window.location.search !== nextSearch ||
        window.location.hash !== nextHash
      ) {
        window.history.pushState({ path: nextUrl }, '', nextUrl);
      }
    } catch {
      // Fallback gracefully if History API is restricted in an embedded frame
    }

    setLocation({ pathname: nextPath, search: nextSearch, hash: nextHash });

    if (!nextHash) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  return {
    pathname: location.pathname,
    search: location.search,
    hash: location.hash,
    navigate,
  };
}
