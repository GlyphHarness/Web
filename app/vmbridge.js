// Page-level handle for the shared VM.
// Exposes window.whVm = { v, run, status } so same-origin page code can run
// commands in the VM without going through the chat tool loop.
// Default on. Turn off with localStorage.setItem('wh:vmbridge', '0') and reload.
// Commands run with the same authority as the VM's existing run(): nothing new
// is granted, but any same-origin script gets run() access while this is on.

export function attachVmBridge(getInst) {
  try { if (localStorage.getItem('wh:vmbridge') === '0') return null; } catch {}
  const bridge = Object.freeze({
    v: 1,
    run: async (cmd, t = 60, opt) => {
      const inst = getInst();
      if (!inst) throw new Error('vm not ready');
      return inst.run(String(cmd), Number(t), opt);
    },
    status: () => {
      const inst = getInst();
      try { return inst?.status ? inst.status() : null; } catch (e) { return { error: String(e.message || e) }; }
    },
  });
  Object.defineProperty(window, 'whVm', { value: bridge, writable: false, configurable: false });
  return bridge;
}
