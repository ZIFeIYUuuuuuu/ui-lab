import { contextBridge, ipcRenderer } from "electron";
import type { CanvasData, NotesAction } from "../shared/notes";
contextBridge.exposeInMainWorld("reviewLayer", {
  region: (box: unknown) => ipcRenderer.send("ui:region", box),
  send: (action: NotesAction) => ipcRenderer.send("ui:note", action),
  submit: (action: NotesAction) => ipcRenderer.invoke("ui:submit", action),
  subscribe: (update: (data: CanvasData & { image?: string }) => void) => {
    ipcRenderer.on("ui:board", (_e, state) => update(state));
    ipcRenderer.send("ui:ready");
  },
});
