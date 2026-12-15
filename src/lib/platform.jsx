import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
export async function api(path, options = {}) {
  const {
    body,
    ...rest
  } = options;
  const isFile = typeof File !== 'undefined' && body instanceof File;
  const response = await fetch(path, {
    credentials: 'same-origin',
    ...rest,
    ...(body !== undefined ? {
      body: isFile ? body : JSON.stringify(body),
      headers: {
        'Content-Type': isFile ? 'application/octet-stream' : 'application/json',
        ...(rest.headers || {})
      }
    } : {})
  });
  const result = await response.json().catch(() => ({
    error: 'The server returned an unexpected response.'
  }));
  if (!response.ok) throw new Error(result.error || 'Something went wrong. Please try again.');
  return result;
}
const Context = createContext(null);
export function PlatformProvider({
  children
}) {
  const [config, setConfig] = useState(null),
    [me, setMe] = useState(null),
    [state, setState] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(''),
    [toast, setToast] = useState(null);
  const notify = useCallback((message, type = 'success') => setToast({
    message,
    type,
    id: Date.now()
  }), []);
  const reload = useCallback(async () => {
    const [cfg, identity] = await Promise.all([api('/api/config'), api('/api/me')]);
    setConfig(cfg);
    setMe(identity.user);
    if (identity.user) setState(await api('/api/state'));else setState(null);
    return identity.user;
  }, []);
  useEffect(() => {
    reload().catch(e => setError(e.message)).finally(() => setLoading(false));
  }, [reload]);
  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 6000);
    return () => clearTimeout(timer);
  }, [toast]);
  const mutate = async (path, body, method = 'POST') => {
    const result = await api(path, {
      method,
      body
    });
    await reload();
    return result;
  };
  return <Context.Provider value={{
    config,
    me,
    state,
    loading,
    error,
    reload,
    mutate,
    notify
  }}>{children}{toast && <div className="platform-scope"><div className={`toast ${toast.type}`} role={toast.type === 'error' ? 'alert' : 'status'}><span>{toast.type === 'success' ? '\u2713' : '!'}</span>{toast.message}<button onClick={() => setToast(null)} aria-label="Dismiss notification">&times;</button></div></div>}</Context.Provider>;
}
export const usePlatform = () => useContext(Context);
export function useAction() {
  const {
    notify
  } = usePlatform();
  const [busy, setBusy] = useState(false);
  const run = async (fn, message) => {
    setBusy(true);
    try {
      const result = await fn();
      if (message) notify(message);
      return result;
    } catch (e) {
      notify(e.message, 'error');
      return null;
    } finally {
      setBusy(false);
    }
  };
  return {
    busy,
    run
  };
}
export const dateLabel = (date, options = {
  dateStyle: 'medium'
}) => date ? new Intl.DateTimeFormat('en-IN', {
  timeZone: 'Asia/Kolkata',
  ...options
}).format(new Date(date)) : 'Not scheduled';
export const dateTimeLabel = date => dateLabel(date, {
  dateStyle: 'medium',
  timeStyle: 'short'
}) + ' IST';
export const localDateTime = date => date ? new Date(new Date(date).getTime() + 19800000).toISOString().slice(0, 16) : '';
export const fromIST = value => value ? new Date(value + ':00+05:30').toISOString() : '';
export const initials = name => (name || 'Student').split(' ').slice(0, 2).map(x => x[0]).join('').toUpperCase();
