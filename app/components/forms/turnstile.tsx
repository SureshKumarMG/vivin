import { useEffect, useRef } from "react";

const src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

export function Turnstile({ onToken }: { onToken: (token: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let id: string | undefined;
    const render = () => {
      const t = (window as any).turnstile;
      if (!t || !box.current) return;
      clearInterval(timer);
      id = t.render(box.current, {
        sitekey: import.meta.env.VITE_TURNSTILE_SITE_KEY,
        callback: onToken,
        "expired-callback": () => onToken(""),
      });
    };
    if (!document.querySelector(`script[src="${src}"]`)) {
      const script = document.createElement("script");
      script.src = src;
      document.head.appendChild(script);
    }
    const timer = setInterval(render, 200);
    return () => {
      clearInterval(timer);
      if (id) (window as any).turnstile.remove(id);
    };
  }, [onToken]);
  return <div ref={box} />;
}
