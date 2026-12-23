import { useState } from 'react';
import type { Meta } from '@storybook/react';
import { Button } from '../Button';
import { Input } from '../Input';
import { AlertDialog } from './AlertDialog';
import { AlertDialogExample } from '../../_demo/FoundationExamples';
export default {
  id: 'components-organisms-alertdialog',
  title: 'Components/Organisms/AlertDialog',
  component: AlertDialog,
  tags: ['autodocs'],
} satisfies Meta<typeof AlertDialog>;
export const Interativo = { name: "Interactive", render: () => <AlertDialogExample /> };

function TypeToConfirm() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const project = "website";
  return (
    <>
      <Button variant="danger" onClick={() => setOpen(true)}>Delete project</Button>
      <AlertDialog
        open={open}
        onOpenChange={(next) => { setOpen(next); if (!next) setName(""); }}
        title="Delete the website project?"
        confirmLabel="Delete project"
        destructive
        confirmDisabled={name !== project}
        onConfirm={() => { setOpen(false); setName(""); }}
      >
        <p>The project and its files are deleted for everyone. Type <strong>{project}</strong> to confirm.</p>
        <Input label="Project name" value={name} onValueChange={setName} autoComplete="off" />
      </AlertDialog>
    </>
  );
}

/** The confirm button stays off until the person types the project name. */
export const DigitarParaConfirmar = { name: "Type to confirm", render: () => <TypeToConfirm /> };
