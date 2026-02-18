/** biome-ignore-all lint/a11y/useKeyWithClickEvents: Suppressing this warning as it is a false positive */
'use client';

import { Check, Copy, Image, Video, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from './ui/button';

interface MediaModalProps {
  isOpen: boolean;
  onClose: () => void;
  attachment: {
    type: 'screenshot' | 'video' | 'log';
    name: string;
    content?: string;
  };
}

export function MediaModal({ isOpen, onClose, attachment }: MediaModalProps) {
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = async () => {
    if (attachment.content) {
      try {
        await navigator.clipboard.writeText(attachment.content);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 z-50 flex items-center justify-center bg-black/50' onClick={onClose}>
      <div
        className='relative w-full max-w-4xl max-h-[90vh] bg-background rounded-lg shadow-lg'
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className='flex items-center justify-between border-b p-4'>
          <h2 className='text-lg font-semibold'>{attachment.name}</h2>
          <Button onClick={onClose} className='rounded-lg p-1 hover:bg-muted'>
            <X className='h-5 w-5' />
          </Button>
        </div>

        {/* Content */}
        <div className='overflow-auto max-h-[calc(90vh-100px)] p-4'>
          {attachment.type === 'screenshot' && (
            <div className='flex items-center justify-center bg-slate-900 rounded p-4'>
              <div className='text-center'>
                <div className='inline-flex h-48 w-96 bg-slate-800 rounded items-center justify-center'>
                  <div className='text-slate-400'>
                    <Image className='h-16 w-16 mx-auto mb-2 opacity-30' />
                    <p className='text-sm'>Screenshot: {attachment.name}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {attachment.type === 'video' && (
            <div className='flex items-center justify-center bg-slate-900 rounded p-4'>
              <div className='w-full max-w-2xl'>
                <div className='bg-slate-800 rounded aspect-video flex items-center justify-center'>
                  <div className='text-center text-slate-300'>
                    <Video className='h-16 w-16 mx-auto mb-4 opacity-50' />
                    <p className='text-sm'>Video: {attachment.name}</p>
                    <p className='text-xs text-slate-500 mt-2'>Video playback would load here</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {attachment.type === 'log' && attachment.content && (
            <div className='space-y-2'>
              <div className='flex items-center justify-between px-4 py-2 bg-slate-800 rounded-t'>
                <span className='text-slate-300 text-sm font-semibold'>Console Log</span>
                <Button
                  onClick={handleCopy}
                  className='flex items-center gap-1 px-3 py-1.5 text-slate-300 hover:text-slate-100 hover:bg-slate-700 rounded transition-colors'
                  title='Copy log content'
                >
                  {isCopied ? (
                    <>
                      <Check className='h-4 w-4' />
                      <span className='text-xs'>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className='h-4 w-4' />
                      <span className='text-xs'>Copy</span>
                    </>
                  )}
                </Button>
              </div>
              <div className='bg-slate-900 text-slate-100 p-4 rounded-b font-mono text-sm overflow-x-auto max-h-96 overflow-y-auto'>
                {attachment.content.split('\n').map((line: string, idx: number) => (
                  <div key={idx} className='whitespace-pre-wrap wrap-break-word'>
                    {line}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
