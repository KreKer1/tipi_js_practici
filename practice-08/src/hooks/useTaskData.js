import { useEffect, useRef, useState } from 'react';

export function useTaskData({ api, filters }) {
  const { q, completed, priority, categoryId } = filters;
  const [snapshot, setSnapshot] = useState({ tasks: [], categories: [], meta: { total: 0 } });
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [revision, setRevision] = useState(0);
  const [mutationError, setMutationError] = useState(null);
  const [pending, setPending] = useState(false);
  const mutation = useRef(null);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setStatus('loading');
    setError(null);
    async function load() {
      try {
        const data = await api.loadInitialData({ q, completed, priority, categoryId }, { signal });
        if (signal.aborted) return;
        setSnapshot(data);
        setStatus('ready');
      } catch (failure) {
        if (signal.aborted) return;
        setError(failure);
        setStatus('error');
      }
    }
    load();
    return () => controller.abort();
  }, [api, q, completed, priority, categoryId, revision]);

  useEffect(() => () => {
    mutation.current?.abort();
    mutation.current = null;
  }, []);

  function refresh() {
    setRevision(previous => previous + 1);
  }

  async function mutate(action) {
    if (mutation.current || status !== 'ready') return false;
    const controller = new AbortController();
    mutation.current = controller;
    setPending(true);
    setMutationError(null);
    try {
      await action({ signal: controller.signal });
      if (controller.signal.aborted) return false;
      refresh();
      return true;
    } catch (failure) {
      if (!controller.signal.aborted) setMutationError(failure);
      return false;
    } finally {
      if (mutation.current === controller) {
        mutation.current = null;
        setPending(false);
      }
    }
  }

  return {
    snapshot, status, error, isLoading: status === 'loading', mutationError, pending, refresh,
    saveTask: (id, value) => mutate(options => id === null
      ? api.createTask(value, options) : api.updateTask(id, value, options)),
    toggleTask: task => mutate(options => api.setTaskCompleted(task.id, !task.completed, options)),
    deleteTask: id => mutate(options => api.deleteTask(id, options)),
    resetData: () => mutate(options => api.resetDemoData(options)),
  };
}
