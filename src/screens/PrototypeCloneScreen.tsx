import React, { useEffect, useRef } from 'react';
import '../prototype/prototype.css';

declare global {
  interface Window {
    __SQALIBLE_CLONE_BOOTED__?: boolean;
  }
}

function loadScriptSequential(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[data-sqalible-src="${src}"]`);
    if (existing) {
      resolve();
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = false;
    s.dataset.sqalibleSrc = src;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.body.appendChild(s);
  });
}

export const PrototypeCloneScreen: React.FC = () => {
  const mounted = useRef(false);

  useEffect(() => {
    if (mounted.current || window.__SQALIBLE_CLONE_BOOTED__) return;
    mounted.current = true;
    window.__SQALIBLE_CLONE_BOOTED__ = true;

    (async () => {
      await loadScriptSequential('/prototype/core.js');
      await loadScriptSequential('/prototype/org-core-hr.js');
      await loadScriptSequential('/prototype/employee-management.js');
    })();
  }, []);

  return <div id="root" />;
};
