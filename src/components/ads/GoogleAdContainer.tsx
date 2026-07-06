import React, { useEffect, useState, useRef } from "react";

interface GoogleAdContainerProps {
  location: string;
}

let adsCache: any[] | null = null;
let adsPromise: Promise<any[]> | null = null;

const fetchActiveAds = (): Promise<any[]> => {
  if (adsCache) return Promise.resolve(adsCache);
  if (adsPromise) return adsPromise;

  adsPromise = fetch("/api/google-ads")
    .then((res) => (res.ok ? res.json() : []))
    .then((data) => {
      adsCache = data;
      return data;
    })
    .catch(() => []);
  return adsPromise;
};

export default function GoogleAdContainer({ location }: GoogleAdContainerProps) {
  const [ad, setAd] = useState<any | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchActiveAds().then((ads) => {
      const matched = ads.find((a: any) => a.pageLocation === location && a.status === "enabled");
      setAd(matched || null);
    });
  }, [location]);

  useEffect(() => {
    if (!ad || !containerRef.current) return;

    // Clear previous contents
    containerRef.current.innerHTML = "";

    // Create an isolated iframe to cleanly mount script blocks
    const iframe = document.createElement("iframe");
    iframe.style.width = "100%";
    iframe.style.border = "none";
    iframe.style.overflow = "hidden";
    iframe.setAttribute("scrolling", "no");
    iframe.setAttribute("id", `google-ad-frame-${location.toLowerCase().replace(/\s+/g, '-')}`);

    const adjustHeight = () => {
      try {
        const doc = iframe.contentDocument || iframe.contentWindow?.document;
        if (doc && doc.body) {
          const height = doc.body.scrollHeight || doc.documentElement.scrollHeight;
          if (height > 0) {
            iframe.style.height = `${height}px`;
          }
        }
      } catch (e) {
        // Fallback heights if cross-origin scripts block document access
        if (ad.adType.includes("Banner")) iframe.style.height = "90px";
        else if (ad.adType.includes("Sidebar") || ad.adType.includes("Display")) iframe.style.height = "250px";
        else iframe.style.height = "120px";
      }
    };

    iframe.onload = () => {
      setTimeout(adjustHeight, 350); // Small buffer for ad layout calculations
    };

    // HTML wrapper with transparent body backgrounds
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            html, body {
              margin: 0;
              padding: 0;
              background: transparent;
              overflow: hidden;
              display: flex;
              justify-content: center;
              align-items: center;
              width: 100%;
            }
          </style>
        </head>
        <body>
          <div style="width: 100%; display: flex; justify-content: center;">
            ${ad.adCode}
          </div>
          <script>
            // Periodically report layout heights to container if possible
            window.addEventListener('load', () => {
              if (window.parent) {
                try {
                  const h = document.body.scrollHeight;
                  window.parent.postMessage({ type: 'resize-ad', location: '${location}', height: h }, '*');
                } catch(e){}
              }
            });
          </script>
        </body>
      </html>
    `;

    iframe.srcdoc = htmlContent;
    containerRef.current.appendChild(iframe);

    // Global message listener fallback for cross-domain sizing updates
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.type === "resize-ad" && event.data.location === location) {
        if (event.data.height > 0) {
          iframe.style.height = `${event.data.height}px`;
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [ad, location]);

  if (!ad) return null;

  return (
    <div 
      className="w-full my-4 flex justify-center items-center overflow-hidden rounded-xl border border-white/5 bg-slate-900/10 p-1.5" 
      id={`google-ad-${location.toLowerCase().replace(/\s+/g, '-')}`}
    >
      <div ref={containerRef} className="w-full max-w-full flex justify-center"></div>
    </div>
  );
}
