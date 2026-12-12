// Adapted from Vercel AI Elements, Copyright 2023 Vercel, Inc. Apache-2.0.
import React, { useEffect, useRef, useState } from "react";
import "./persona.css";

const states = { idle: "待机", listening: "聆听", thinking: "思考", speaking: "说话", asleep: "休眠" };

async function binary(url, signal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`无法读取 ${url.pathname}`);
  return response.arrayBuffer();
}

async function loadPersona(signal) {
  const [{ Rive, RuntimeLoader }, wasm, buffer] = await Promise.all([
    import("./rive-runtime.js"),
    binary(new URL("./rive.wasm", import.meta.url), signal),
    binary(new URL("./orb.riv", import.meta.url), signal),
  ]);
  RuntimeLoader.setWasmBinary(wasm);
  return { Rive, buffer };
}

// This .riv has no view model. Use the live input wrappers of the pinned
// @rive-app/canvas 2.59.0 animator until the artwork is re-exported with bindings.
// Only change the four state flags; color and pointer hover belong to the asset.
function stateFlags(instance) {
  const machine = instance.animator?.stateMachines.find(m => m.name === "default");
  return machine?.inputs.filter(input => Object.hasOwn(states, input.name)) || [];
}

export function Persona({ state = "idle", paused = false, onReady, onError }) {
  const canvas = useRef(null);
  const [player, setPlayer] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let instance;
    let resize;
    function failed() {
      if (!signal.aborted) onError?.();
    }
    loadPersona(signal).then(({ Rive, buffer }) => {
      if (signal.aborted) return;
      instance = new Rive({
        canvas: canvas.current,
        buffer,
        autoplay: true,
        stateMachine: "default",
        onLoad() {
          if (signal.aborted) return;
          const flags = stateFlags(instance);
          if (flags.length !== 4) return failed();
          resize = new ResizeObserver(() => instance.resizeDrawingSurfaceToCanvas());
          resize.observe(canvas.current);
          setPlayer({ instance, flags });
          onReady?.();
        },
        onLoadError: failed,
      });
    }).catch(failed);
    return () => {
      controller.abort();
      resize?.disconnect();
      instance?.cleanup();
    };
  }, [onReady, onError]);

  useEffect(() => {
    if (!player) return;
    for (const input of player.flags) input.value = input.name === state;
  }, [player, state]);
  useEffect(() => {
    if (!player) return;
    if (paused) player.instance.pause();
    else if (!player.instance.isPlaying) player.instance.play();
  }, [player, paused]);

  return <canvas ref={canvas} aria-label={`角色状态 · ${states[state]}`} />;
}

const controls = {
  idle: "激活光球", loading: "加载中…", playing: "暂停动画", paused: "继续动画", error: "重新加载",
};

export default function Demo() {
  const [state, setState] = useState("idle");
  const [status, setStatus] = useState("idle");
  const pending = status === "idle" || status === "error";
  const ready = status === "playing" || status === "paused";
  const onReady = React.useCallback(() => setStatus("playing"), []);
  const onError = React.useCallback(() => setStatus("error"), []);

  function toggle() {
    if (pending) setStatus("loading");
    else if (ready) setStatus(status === "playing" ? "paused" : "playing");
  }

  return (
    <div className="persona-demo">
      <div className="persona-stage">
        {!pending && <Persona state={state} paused={status === "paused"} onReady={onReady} onError={onError} />}
        {!ready && <span className="persona-placeholder" aria-hidden="true" />}
      </div>
      <div className="persona-controls">
        <select aria-label="角色状态" value={state} onChange={event => {
          setState(event.target.value);
          if (pending || status === "paused") toggle();
        }}>
          {Object.entries(states).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
        </select>
        <button type="button" className={pending ? "activate" : ""} aria-live="polite"
          aria-disabled={status === "loading"} onClick={toggle}>
          {controls[status]}
        </button>
      </div>
      {status === "error" && <p role="alert">光球加载失败，请重试。</p>}
    </div>
  );
}
