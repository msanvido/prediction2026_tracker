'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NewPredictionPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const formData = new FormData(e.currentTarget);
    const body = {
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      category: formData.get('category') as string,
      source_url: formData.get('source_url') as string,
    };

    try {
      const res = await fetch('/api/predictions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Failed to create prediction');
      router.push(`/predictions/${data.id}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed');
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl">
      <Link href="/predictions" className="flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-6 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to predictions
      </Link>

      <h1 className="text-2xl font-bold text-white mb-6">Add Prediction</h1>

      <form onSubmit={handleSubmit} className="bg-[#111827] border border-[#1f2937] rounded-xl p-6 space-y-5">
        <Field label="Title" name="title" placeholder="e.g., World Models Breakthrough" required />
        <Field
          label="Description"
          name="description"
          as="textarea"
          placeholder="Detailed description of the prediction..."
          required
          rows={4}
        />
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-1.5">Category</label>
          <select
            name="category"
            defaultValue="technology"
            className="w-full bg-[#0a0f1e] border border-[#1f2937] text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-purple-500/50"
          >
            <option value="AI Research">AI Research</option>
            <option value="AI Systems">AI Systems</option>
            <option value="AI Tools">AI Tools</option>
            <option value="Software Development">Software Development</option>
            <option value="Developer Tools">Developer Tools</option>
            <option value="Content & Media">Content & Media</option>
            <option value="Robotics & Physical AI">Robotics & Physical AI</option>
            <option value="AI Governance">AI Governance</option>
            <option value="Business & Markets">Business & Markets</option>
            <option value="Policy & Regulation">Policy & Regulation</option>
          </select>
        </div>
        <Field label="Source URL" name="source_url" type="url" placeholder="https://..." />

        {error && <p className="text-red-400 text-sm">{error}</p>}

        <div className="flex gap-3 pt-2">
          <Button
            type="submit"
            disabled={loading}
            className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white"
          >
            {loading ? 'Creating...' : 'Create Prediction'}
          </Button>
          <Link href="/predictions">
            <Button variant="outline" type="button" className="border-[#1f2937] text-gray-400 hover:text-white">
              Cancel
            </Button>
          </Link>
        </div>
      </form>
    </div>
  );
}

function Field({
  label,
  name,
  as,
  rows,
  required,
  type = 'text',
  placeholder,
}: {
  label: string;
  name: string;
  as?: 'textarea';
  rows?: number;
  required?: boolean;
  type?: string;
  placeholder?: string;
}) {
  const baseClass = 'w-full bg-[#0a0f1e] border border-[#1f2937] text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-purple-500/50 placeholder:text-gray-600';
  return (
    <div>
      <label className="block text-sm font-medium text-gray-300 mb-1.5">{label}</label>
      {as === 'textarea' ? (
        <textarea name={name} required={required} rows={rows} placeholder={placeholder} className={baseClass} />
      ) : (
        <input name={name} type={type} required={required} placeholder={placeholder} className={baseClass} />
      )}
    </div>
  );
}
