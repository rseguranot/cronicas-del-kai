const downloads = new Map();

export function saveSceneMedia(volume, onProgress) {
  let job = downloads.get(volume);
  if (!job) {
    job = { listeners: new Set(), latest: null, promise: null };
    job.promise = download(volume, progress => {
      job.latest = progress;
      for (const listener of job.listeners) listener(progress);
    }).then(result => { job.listeners.clear(); return result; }, error => {
      downloads.delete(volume);
      throw error;
    });
    downloads.set(volume, job);
  }
  if (!onProgress) return job.promise;
  job.listeners.add(onProgress);
  if (job.latest) onProgress(job.latest);
  return job.promise.finally(() => job.listeners.delete(onProgress));
}

async function download(volume, progress, worker = navigator.serviceWorker) {
  if (!worker) throw new Error('Este navegador no puede preparar la lectura sin conexión.');
  const controller = worker.controller ?? (await worker.ready).active;
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    const fail = 'No se pudieron guardar todos los recursos de este volumen. Revisa tu conexión y vuelve a intentarlo.';
    const finish = success => {
      clearTimeout(timer);
      channel.port1.close();
      if (success) resolve();
      else reject(new Error(fail));
    };
    const timeout = () => setTimeout(() => finish(false), 240000);
    let timer = timeout();
    channel.port1.onmessage = event => {
      if (typeof event.data === 'boolean') return finish(event.data);
      const { saved, total } = event.data ?? {};
      if (!Number.isSafeInteger(saved) || !Number.isSafeInteger(total) || saved < 1 || saved > total) return;
      clearTimeout(timer);
      timer = timeout();
      progress({ saved, total });
    };
    try { controller.postMessage({ type: 'save-scene-media', volume, notifyProgress: true }, [channel.port2]); } catch { finish(false); }
  });
}
