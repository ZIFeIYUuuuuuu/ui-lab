import { contextBridge, ipcRenderer, webUtils } from "electron";
import type { Bridge, State } from "../shared/contracts";

const api: Bridge = {
  quality: (payload) => ipcRenderer.invoke("lab:quality", payload),
  still: (run, round, id) => ipcRenderer.invoke("lab:still", run, round, id),
  research: (payload) => ipcRenderer.invoke("lab:research", payload),
  pathOf: (file) => webUtils.getPathForFile(file),
  frame: (id, index) => ipcRenderer.invoke("lab:frame", id, index),
  gallery: () => ipcRenderer.invoke("lab:gallery"),
  start: () => ipcRenderer.invoke("lab:start"),
  send: (command) => ipcRenderer.invoke("lab:command", command),
  listen: (callback) => {
    const handle = (_event: Electron.IpcRendererEvent, state: State) =>
      callback(state);
    ipcRenderer.on("lab:state", handle);
    return () => {
      ipcRenderer.off("lab:state", handle);
    };
  },
  onPalette: (callback) => {
    const handle = () => callback();
    ipcRenderer.on("lab:palette", handle);
    return () => {
      ipcRenderer.off("lab:palette", handle);
    };
  },
};
contextBridge.exposeInMainWorld("workbench", api);
