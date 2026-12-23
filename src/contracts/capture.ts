// Contratos de captura (FileUpload, VoiceRecorder). O arquivo em si fica fora: a web usa o
// File do DOM e o nativo recebe a lista de um seletor injetado pelo app.

export type FileUploadState = "idle" | "uploading" | "success" | "error";

/** Props for the FileUpload component, sem a lista de arquivos (File na web, objeto do seletor no nativo). */
export interface FileUploadCoreProps {
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  /** Com `multiple`, quantos arquivos a lista aceita no total. Passou disso, nada entra e o erro diz o limite; no limite, a área de escolha some. */
  maxFiles?: number;
  state?: FileUploadState;
  progress?: number;
  /** Progresso de cada arquivo, de 0 a 100, na ordem da lista, durante `uploading`. Cada linha mostra a sua barra; `undefined` na posição deixa a barra daquele arquivo indeterminada. Sem ele, todas as linhas mostram `progress`. */
  fileProgress?: (number | undefined)[];
  errorMessage?: string;
  disabled?: boolean;
  label?: string;
  hint?: string;
}

export type VoiceRecorderState = "idle" | "listening" | "paused" | "error" | "fallback";
/** `panel`: three-band panel. `compact`: one row that takes the place of the composer while recording. */
export type VoiceRecorderVariant = "panel" | "compact";

/** Props for the VoiceRecorder component. A captura do áudio é do app. */
export interface VoiceRecorderCoreProps {
  state?: VoiceRecorderState;
  /** `compact` turns listening/paused into a single row; idle, error and fallback stay the same. */
  variant?: VoiceRecorderVariant;
  duration?: number;
  level?: number;
  transcript?: string;
  errorMessage?: string;
  onStart?: () => void;
  onPause?: () => void;
  onResume?: () => void;
  onCancel?: () => void;
  onFinish?: () => void;
  onRetry?: () => void;
  onUseFallback?: () => void;
}
