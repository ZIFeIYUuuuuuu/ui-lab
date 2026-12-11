// Adapted from Vercel AI Elements. Copyright 2023 Vercel, Inc. Apache-2.0.
import React from "react";
import { cn } from "../../_shared/cn.js";
const Button = ({ variant, size, className, ...props }) => <button type="button" className={cn("inline-flex items-center justify-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-zinc-100", className)} {...props} />;
const Spinner = () => <span className="animate-spin">◌</span>;
import { MicIcon, SquareIcon } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
const detectSpeechInputMode = () => {
  if (typeof window === "undefined") {
    return "none";
  }
  if ("SpeechRecognition" in window || "webkitSpeechRecognition" in window) {
    return "speech-recognition";
  }
  if ("MediaRecorder" in window && "mediaDevices" in navigator) {
    return "media-recorder";
  }
  return "none";
};
const SpeechInput = ({
  onStatus,
  className,
  onTranscriptionChange,
  onAudioRecorded,
  lang = "en-US",
  ...props
}) => {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [mode] = useState(detectSpeechInputMode);
  const [isRecognitionReady, setIsRecognitionReady] = useState(false);
  const recognitionRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const streamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const onTranscriptionChangeRef = useRef(onTranscriptionChange);
  const onAudioRecordedRef = useRef(onAudioRecorded);
  onTranscriptionChangeRef.current = onTranscriptionChange;
  onAudioRecordedRef.current = onAudioRecorded;
  useEffect(() => {
    if (mode !== "speech-recognition") {
      return;
    }
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const speechRecognition = new SpeechRecognition();
    speechRecognition.continuous = true;
    speechRecognition.interimResults = true;
    speechRecognition.lang = lang;
    const handleStart = () => {
      setIsListening(true);
    };
    const handleEnd = () => {
      setIsListening(false);
    };
    const handleResult = (event) => {
      const speechEvent = event;
      let finalTranscript = "";
      for (let i = speechEvent.resultIndex; i < speechEvent.results.length; i += 1) {
        const result = speechEvent.results[i];
        if (result.isFinal) {
          finalTranscript += result[0]?.transcript ?? "";
        }
      }
      if (finalTranscript) {
        onTranscriptionChangeRef.current?.(finalTranscript);
      }
    };
    const handleError = () => {
      onStatus?.("Microphone unavailable");
      setIsListening(false);
    };
    speechRecognition.addEventListener("start", handleStart);
    speechRecognition.addEventListener("end", handleEnd);
    speechRecognition.addEventListener("result", handleResult);
    speechRecognition.addEventListener("error", handleError);
    recognitionRef.current = speechRecognition;
    setIsRecognitionReady(true);
    return () => {
      speechRecognition.removeEventListener("start", handleStart);
      speechRecognition.removeEventListener("end", handleEnd);
      speechRecognition.removeEventListener("result", handleResult);
      speechRecognition.removeEventListener("error", handleError);
      speechRecognition.stop();
      recognitionRef.current = null;
      setIsRecognitionReady(false);
    };
  }, [mode, lang]);
  useEffect(
    () => () => {
      if (mediaRecorderRef.current?.state === "recording") {
        mediaRecorderRef.current.stop();
      }
      if (streamRef.current) {
        for (const track of streamRef.current.getTracks()) {
          track.stop();
        }
      }
    },
    []
  );
  const startMediaRecorder = useCallback(async () => {
    if (!onAudioRecordedRef.current) {
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mediaRecorder = new MediaRecorder(stream);
      audioChunksRef.current = [];
      const handleDataAvailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      const handleStop = async () => {
        for (const track of stream.getTracks()) {
          track.stop();
        }
        streamRef.current = null;
        const audioBlob = new Blob(audioChunksRef.current, {
          type: "audio/webm"
        });
        if (audioBlob.size > 0 && onAudioRecordedRef.current) {
          setIsProcessing(true);
          try {
            const transcript = await onAudioRecordedRef.current(audioBlob);
            if (transcript) {
              onTranscriptionChangeRef.current?.(transcript);
            }
          } catch {
          } finally {
            setIsProcessing(false);
          }
        }
      };
      const handleError = () => {
        onStatus?.("Microphone unavailable");
        setIsListening(false);
        for (const track of stream.getTracks()) {
          track.stop();
        }
        streamRef.current = null;
      };
      mediaRecorder.addEventListener("dataavailable", handleDataAvailable);
      mediaRecorder.addEventListener("stop", handleStop);
      mediaRecorder.addEventListener("error", handleError);
      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start();
      setIsListening(true);
    } catch {
      onStatus?.("Microphone unavailable");
      setIsListening(false);
    }
  }, []);
  const stopMediaRecorder = useCallback(() => {
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
    setIsListening(false);
  }, []);
  const toggleListening = useCallback(() => {
    if (mode === "speech-recognition" && recognitionRef.current) {
      if (isListening) {
        recognitionRef.current.stop();
      } else {
        recognitionRef.current.start();
      }
    } else if (mode === "media-recorder") {
      if (isListening) {
        stopMediaRecorder();
      } else {
        startMediaRecorder();
      }
    }
  }, [mode, isListening, startMediaRecorder, stopMediaRecorder]);
  const isDisabled = mode === "none" || mode === "speech-recognition" && !isRecognitionReady || mode === "media-recorder" && !onAudioRecorded || isProcessing;
  return <div className="relative inline-flex items-center justify-center">
      {
    /* Animated pulse rings */
  }
      {isListening && [0, 1, 2].map((index) => <div
    className="absolute inset-0 animate-ping rounded-full border-2 border-red-400/30"
    key={index}
    style={{
      animationDelay: `${index * 0.3}s`,
      animationDuration: "2s"
    }}
  />)}

      {
    /* Main record button */
  }
      <Button
    className={cn(
      "relative z-10 rounded-full transition-all duration-300",
      isListening ? "bg-destructive text-white hover:bg-destructive/80 hover:text-white" : "bg-primary text-primary-foreground hover:bg-primary/80 hover:text-primary-foreground",
      className
    )}
    disabled={isDisabled}
    onClick={toggleListening}
    {...props}
  >
        {isProcessing && <Spinner />}
        {!isProcessing && isListening && <SquareIcon className="size-4" />}
        {!(isProcessing || isListening) && <MicIcon className="size-4" />}
      </Button>
    </div>;
};
function Demo() {
  const [message, set] = React.useState("Click the microphone to start speaking");
  const [audio, setAudio] = React.useState("");
  React.useEffect(() => () => {
    if (audio) URL.revokeObjectURL(audio);
  }, [audio]);
  return <div className="grid justify-items-center gap-4"><SpeechInput aria-label="Toggle microphone" className="size-12 bg-black text-white hover:bg-zinc-800" onStatus={set} onTranscriptionChange={set} onAudioRecorded={async (blob) => {
    setAudio(URL.createObjectURL(blob));
    set("Recording complete");
    return "";
  }} /><p role="status">{message}</p>{audio && <audio controls src={audio} />}</div>;
}
export {
  SpeechInput,
  Demo as default
};
