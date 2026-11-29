const downloads = new Map();

export function saveSceneMedia(volume) {
  if (!downloads.has(volume)) {
    downloads.set(volume, download(volume).then(result => result, error => {
      downloads.delete(volume);
      throw error;
    }));
  }
  return downloads.get(volume);
}

async function download(volume, worker = navigator.serviceWorker) {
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
    const timer = setTimeout(() => finish(false), 240000);
    channel.port1.onmessage = event => finish(event.data === true);
    try { controller.postMessage({ type: 'save-scene-media', volume }, [channel.port2]); } catch { finish(false); }
  });
}
