'use client';

import { useState } from 'react';
import { Scan, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface ScanButtonProps {
  predictionId?: number;
  onComplete?: () => void;
  className?: string;
  size?: 'sm' | 'default';
}

type ScanState = 'idle' | 'scanning' | 'success' | 'error';

export function ScanButton({ predictionId, onComplete, className, size = 'default' }: ScanButtonProps) {
  const [state, setScanState] = useState<ScanState>('idle');
  const [message, setMessage] = useState('');

  async function handleScan() {
    setScanState('scanning');
    setMessage('');
    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(predictionId ? { prediction_id: predictionId } : {}),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Scan failed');
      setScanState('success');
      setMessage(
        predictionId
          ? `Found ${data.evidenceFound ?? 0} evidence items`
          : `Scanned ${data.predictionsScanned ?? 0} predictions, found ${data.evidenceFound ?? 0} evidence items`
      );
      onComplete?.();
      setTimeout(() => setScanState('idle'), 5000);
    } catch (err) {
      setScanState('error');
      setMessage(err instanceof Error ? err.message : 'Scan failed');
      setTimeout(() => setScanState('idle'), 5000);
    }
  }

  const isLoading = state === 'scanning';

  return (
    <div className={cn('flex flex-col items-start gap-1', className)}>
      <Button
        onClick={handleScan}
        disabled={isLoading}
        size={size}
        className={cn(
          'font-medium transition-all',
          state === 'idle' && 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white',
          state === 'scanning' && 'bg-purple-600/50 text-white',
          state === 'success' && 'bg-green-600/80 text-white',
          state === 'error' && 'bg-red-600/80 text-white',
        )}
      >
        {state === 'scanning' && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {state === 'success' && <CheckCircle className="mr-2 h-4 w-4" />}
        {state === 'error' && <AlertCircle className="mr-2 h-4 w-4" />}
        {state === 'idle' && <Scan className="mr-2 h-4 w-4" />}
        {state === 'idle' && (predictionId ? 'Scan This' : 'Scan All')}
        {state === 'scanning' && 'Scanning...'}
        {state === 'success' && 'Done!'}
        {state === 'error' && 'Failed'}
      </Button>
      {message && (
        <p className={cn('text-xs', state === 'error' ? 'text-red-400' : 'text-green-400')}>
          {message}
        </p>
      )}
    </div>
  );
}
