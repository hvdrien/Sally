// Entry point. Outside Tauri (plain `npm run dev` in a browser), a small fake
// back end stands in for the file system so the editor can be tried quickly.

async function boot() {
  if (import.meta.env.DEV && !("__TAURI_INTERNALS__" in window)) {
    const { installBrowserMock } = await import("./browser-mock");
    installBrowserMock();
  }
  await import("./main");
}

void boot();
