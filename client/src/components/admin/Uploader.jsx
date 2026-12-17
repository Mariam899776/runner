import { Upload } from 'lucide-react';
import { useState } from 'react';
import { signUpload } from '../../services/admin.js';
import { useToast } from '../../context/ToastContext.jsx';

/**
 * Uploads straight to Cloudinary with a server-signed request. When the store has
 * no Cloudinary keys it says so and leaves the URL field as the way in, rather than
 * showing a button that quietly does nothing.
 */
export default function Uploader({ folder = 'products', onUploaded, multiple = true }) {
  const [state, setState] = useState('idle');
  const [note, setNote] = useState('');
  const toast = useToast();

  const pick = async (event) => {
    const files = [...(event.target.files || [])];
    if (files.length === 0) return;
    setState('busy');
    setNote('');
    try {
      const { data } = await signUpload(folder);
      const urls = [];
      for (const file of files) {
        const body = new FormData();
        body.append('file', file);
        body.append('api_key', data.apiKey);
        body.append('timestamp', String(data.timestamp));
        body.append('folder', data.folder);
        body.append('signature', data.signature);
        const res = await fetch(`https://api.cloudinary.com/v1_1/${data.cloudName}/auto/upload`, { method: 'POST', body });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error?.message || 'Upload failed.');
        urls.push(json.secure_url);
      }
      onUploaded(urls);
      toast.success(`${urls.length} file${urls.length > 1 ? 's' : ''} uploaded.`);
      setState('idle');
    } catch (err) {
      setState('unavailable');
      setNote(err.message);
    } finally {
      event.target.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className={`inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs uppercase tracking-wider ${state === 'busy' ? 'opacity-60' : 'hover:border-accent hover:text-accent'}`}>
        <Upload width={14} height={14} />
        {state === 'busy' ? 'Uploading…' : multiple ? 'Upload images' : 'Upload file'}
        <input type="file" accept={folder === 'models' ? '.glb,.gltf' : 'image/*'} multiple={multiple} onChange={pick} className="hidden" disabled={state === 'busy'} />
      </label>
      {note && <p className="text-[11px] leading-relaxed text-amber-300">{note}</p>}
    </div>
  );
}
