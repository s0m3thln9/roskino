'use client';

import Image from 'next/image';
import { useId, useState } from 'react';
import { cn } from '@/shared/lib';
import { Button, Modal } from '@/shared/ui';
import type { AuthLabels } from '../model/labels';
import { LoginForm } from './LoginForm';
import { RecoverAccessForm } from './RecoverAccessForm';

const SHOW_PASSWORD_RECOVERY = false;

type Step =
  { type: 'login' } | { type: 'recover' } | { type: 'welcome'; name: string } | { type: 'sent' };

type AuthDialogProps = {
  open: boolean;
  labels: AuthLabels;
  onClose: () => void;
  onAuthenticated: () => void;
};

function SuccessBadge() {
  return (
    <Image
      src="/images/success-badge.svg"
      alt=""
      aria-hidden
      width={160}
      height={160}
      className="size-40"
    />
  );
}

export function AuthDialog({ open, labels, onClose, onAuthenticated }: AuthDialogProps) {
  const [step, setStep] = useState<Step>({ type: 'login' });
  const titleId = useId();

  const handleClose = () => {
    const authenticated = step.type === 'welcome';
    setStep({ type: 'login' });
    if (authenticated) onAuthenticated();
    else onClose();
  };

  return (
    <Modal
      open={open}
      variant="dark"
      onClose={handleClose}
      closeLabel={labels.close}
      labelledBy={titleId}
      className={cn(
        'ym-hide-content',
        (step.type === 'login' || step.type === 'recover') && 'flex flex-col',
        step.type === 'recover' && 'md:min-h-170',
      )}
    >
      {step.type === 'login' && (
        <LoginForm
          titleId={titleId}
          labels={labels}
          onSuccess={(name) => setStep({ type: 'welcome', name })}
          onCancel={handleClose}
          onForgot={SHOW_PASSWORD_RECOVERY ? () => setStep({ type: 'recover' }) : undefined}
        />
      )}

      {step.type === 'recover' && (
        <RecoverAccessForm
          titleId={titleId}
          labels={labels}
          onSent={() => setStep({ type: 'sent' })}
          onCancel={() => setStep({ type: 'login' })}
        />
      )}

      {step.type === 'welcome' && (
        <div className="flex flex-col items-center pt-8 text-center md:pt-7.5">
          <SuccessBadge />
          <p className="mt-12 typo-text-3 md:mt-10">{labels.welcomeBack}</p>
          <p id={titleId} className="mt-1 typo-title uppercase">
            {step.name}
          </p>
          <Button width="full" onClick={handleClose} className="mt-12">
            {labels.letsGo}
          </Button>
        </div>
      )}

      {step.type === 'sent' && (
        <div className="flex flex-col items-center pt-8 text-center md:pt-7.5">
          <SuccessBadge />
          <p id={titleId} className="mt-12 typo-text-3 md:mt-10">
            {labels.sentTitle}
          </p>
          <p className="mt-2.5 max-w-80 text-base md:text-sm">{labels.sentText}</p>
          <Button width="full" onClick={handleClose} className="mt-12">
            {labels.ok}
          </Button>
        </div>
      )}
    </Modal>
  );
}
