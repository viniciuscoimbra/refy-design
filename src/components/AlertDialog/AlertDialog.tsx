import { useId } from 'react';
import type { ReactNode } from 'react';
import { Modal } from '../Modal';
import { Button } from '../Button';
import { useComponentMessages } from "../../lib/locale";
import * as enMessages from "../../lib/messages/en";
export interface AlertDialogProps {
  /** Shows the dialog. */
  open: boolean;
  /** Receives `false` when Cancel or Esc closes the dialog. Confirm does not close it: close it in `onConfirm` once the action ends. */
  onOpenChange: (open: boolean) => void;
  /** Question in the dialog title, such as "Delete the account?". */
  title: string;
  /** What happens if the person confirms. A failure message also goes here. */
  children: ReactNode;
  /** Runs the action. The dialog stays open until `open` turns `false`. */
  onConfirm: () => void;
  /** Text of the confirm button, a verb with its object such as "Delete account". Default "Confirm" in the active language. */
  confirmLabel?: string;
  /** Text of the cancel button. Default "Cancel" in the active language. */
  cancelLabel?: string;
  /** Paints the confirm button as danger, for an action that cannot be undone. */
  destructive?: boolean;
  /** While the action runs: confirm shows loading, and Cancel and Esc do nothing. */
  pending?: boolean;
  /** Keeps the confirm button off until a condition holds, such as typing the project name. */
  confirmDisabled?: boolean;
}
export function AlertDialog({
  open,
  onOpenChange,
  title,
  children,
  onConfirm,
  confirmLabel: confirmLabelProp,
  cancelLabel: cancelLabelProp,
  destructive = false,
  pending = false,
  confirmDisabled = false,
}: AlertDialogProps) {
  const m = useComponentMessages("alertDialog", enMessages.alertDialog);
  const confirmLabel = confirmLabelProp ?? m.confirm;
  const cancelLabel = cancelLabelProp ?? m.cancel;
  const description = useId();
  return (
    <Modal
      open={open}
      onClose={() => {
        if (!pending) onOpenChange(false);
      }}
      title={title}
      role="alertdialog"
      hideCloseButton
      closeOnBackdrop={false}
      ariaDescribedBy={description}
      footer={
        <>
          <Button disabled={pending} onClick={() => onOpenChange(false)}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? 'danger' : 'primary'}
            loading={pending}
            disabled={confirmDisabled}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div id={description}>{children}</div>
    </Modal>
  );
}
