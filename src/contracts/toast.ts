// Contrato de props do Toast: o que a web e o nativo implementam igual.
// A web estende este tipo com os atributos do DOM; o nativo, com os do React Native.

export type ToastTone = "default" | "success" | "danger";

/** Dados de um toast na pilha. */
export interface ToastData {
  id: string;
  title: string;
  description?: string;
  tone?: ToastTone;
  /** Ação inline (ex.: Desfazer). */
  action?: { label: string; onClick: () => void };
  /** ms até auto-dispensar. `null` = fica até fechar. Padrão 5000. */
  duration?: number | null;
}

/** Props for a single Toast notification. */
export interface ToastCoreProps extends ToastData {
  onDismiss?: (id: string) => void;
  /** Enters and leaves from above, for a toast shown at the top of the screen. The region at the top passes it. Default false. */
  fromTop?: boolean;
}

/** Props for the ToastRegion stack. */
export interface ToastRegionCoreProps {
  /** Pilha de toasts (controlada — o app é dono da lista). */
  toasts: ToastData[];
  /** Remove um toast da lista (auto-dismiss, ×, ou após a ação). */
  onDismiss: (id: string) => void;
  /** Canto da tela, ou o centro da borda de baixo ou de cima. Padrão `bottom-right`. */
  position?: "bottom-right" | "bottom-left" | "bottom-center" | "top-right" | "top-center";
}
