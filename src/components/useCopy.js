import { useEffect, useRef, useState } from 'react';

/** Older browsers and pages inside frames can refuse the clipboard API. */
function copyWithSelection(text) {
  const box = document.createElement('textarea');
  box.value = text;
  box.style.position = 'fixed';
  box.style.opacity = '0';
  document.body.append(box);
  box.select();
  const ok = document.execCommand('copy');
  box.remove();
  return ok;
}

export function useCopy(idleLabel) {
  const [label, setLabel] = useState(idleLabel);
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async (text) => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      ok = copyWithSelection(text);
    }
    setLabel(ok ? 'Copied' : 'Copying was blocked');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLabel(idleLabel), 2000);
  };
  return { label, copy };
}
