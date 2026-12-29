"use client";

import React from "react";

export function useApi<T>(load: () => Promise<T>, key = "") {
  const [version, setVersion] = React.useState(0);
  const requestKey = `${key}:${version}`;
  const [state, setState] = React.useState<{ key?: string; data?: T; error?: string }>({});
  const loadRef = React.useRef(load);

  React.useEffect(() => {
    loadRef.current = load;
  });

  React.useEffect(() => {
    let active = true;
    loadRef.current().then(
      (data) => {
        if (active) setState({ key: requestKey, data });
      },
      (error: Error) => {
        if (!active) return;
        setState((previous) => ({
          key: requestKey,
          data: previous.key?.startsWith(`${key}:`) ? previous.data : undefined,
          error: error.message,
        }));
      },
    );
    return () => {
      active = false;
    };
  }, [key, requestKey]);

  const reload = React.useCallback(() => setVersion((current) => current + 1), []);

  return {
    data: state.key?.startsWith(`${key}:`) ? state.data : undefined,
    error: state.key === requestKey ? state.error : undefined,
    isLoading: state.key !== requestKey,
    reload,
  };
}
