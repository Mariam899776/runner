import { useEffect, useState } from 'react';
import api from '../services/api.js';

/**
 * When the deployment has no database connection yet, say so plainly instead of
 * letting empty product grids look like a broken shop.
 */
export default function DbNotice() {
  const [state, setState] = useState(null);

  useEffect(() => {
    let alive = true;
    api.get('/health')
      .then((res) => { if (alive) setState(res?.data?.db || 'connected'); })
      .catch(() => { if (alive) setState('unknown'); });
    return () => { alive = false; };
  }, []);

  if (state !== 'not_configured') return null;

  return (
    <div className="border-b border-accent/30 bg-accent/10">
      <p className="mx-auto max-w-7xl px-5 py-2.5 text-center text-xs text-accent md:text-sm">
        This deployment has no database connected yet, so the catalogue is empty. Everything else, including the 3D viewer, is live.
      </p>
    </div>
  );
}
