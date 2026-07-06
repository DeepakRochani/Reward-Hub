import React, { useEffect, useState, useRef } from "react";

interface AdsterraAd {
  id: number;
  adName: string;
  adType: string;
  placementName: string;
  adCode: string;
  status: string;
  impressions: number;
  clicks: number;
  dailyImpressionLimit: number;
  deviceTargeting: string;
}

interface AdsterraAdContainerProps {
  location: string;
}

let adsCache: AdsterraAd[] | null = null;
let adsPromise: Promise<AdsterraAd[]> | null = null;

const fetchActiveAdsterraAds = (): Promise<AdsterraAd[]> => {
  if (adsCache) return Promise.resolve(adsCache);
  if (adsPromise) return adsPromise;

  adsPromise = fetch("/api/adsterra-ads")
    .then((res) => (res.ok ? res.json() : []))
    .then((data) => {
      adsCache = data;
      return data;
    })
    .catch(() => []);
  return adsPromise;
};

export default function AdsterraAdContainer({ location }: AdsterraAdContainerProps) {
  const [ad, setAd] = useState<AdsterraAd | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const impressionLogged = useRef<boolean>(false);

  useEffect(() => {
    // Reset impression tracker when ad or location changes
    impressionLogged.current = false;

    fetchActiveAdsterraAds().then((ads) => {
      // Filter for location and enabled status
      const potentialAds = ads.filter(
        (a) => a.placementName === location && a.status === "enabled"
      );

      if (potentialAds.length === 0) {
        setAd(null);
        return;
      }

      // Detect device type
      const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      ) || window.innerWidth < 768;

      // Find first ad that matches device targeting
      const matched = potentialAds.find((a) => {
        if (a.deviceTargeting === "mobile" && !isMobile) return false;
        if (a.deviceTargeting === "desktop" && isMobile) return false;
        return true;
      });

      setAd(matched || null);
    });
  }, [location]);

  // Log impressions and mount code
  useEffect(() => {
    if (!ad) return;

    // Log impression to backend once per ad render
    if (!impressionLogged.current) {
      impressionLogged.current = true;
      fetch(`/api/adsterra-ads/${ad.id}/impression`, { method: "POST" }).catch(() => {});
    }

    if (!containerRef.current) return;

    // Clear previous contents
    containerRef.current.innerHTML = "";

    // For Popunder, Social Bar, or Interstitial scripts, they may need to be injected directly into the main DOM
    // rather than inside an iframe because they need to break out of the container or hook global events.
    if (
      ad.adType === "Popunder" ||
      ad.adType === "Social Bar" ||
      ad.adType === "Interstitial"
    ) {
      const wrapper = document.createElement("div");
      wrapper.id = `adsterra-global-wrapper-${ad.id}`;
      // Parse script elements from the ad code and insert them directly
      const tempDiv = document.createElement("div");
      tempDiv.innerHTML = ad.adCode;
      
      const scripts = Array.from(tempDiv.querySelectorAll("script"));
      scripts.forEach((oldScript) => {
        const newScript = document.createElement("script");
        Array.from(oldScript.attributes).forEach((attr) => {
          newScript.setAttribute(attr.name, attr.value);
        });
        if (oldScript.src) {
          newScript.src = oldScript.src;
        } else {
          newScript.textContent = oldScript.textContent;
        }
        wrapper.appendChild(newScript);
      });

      // Also append non-script markup (styles, HTML)
      Array.from(tempDiv.childNodes).forEach((node) => {
        if (node.nodeName !== "SCRIPT") {
          wrapper.appendChild(node.cloneNode(true));
        }
      });

      containerRef.current.appendChild(wrapper);
      return;
    }

    // Direct Link / Smart Link styling representation
    if (ad.adType === "Direct Link / Smart Link") {
      const linkDiv = document.createElement("div");
      linkDiv.className = "flex flex-col items-center justify-center p-4 bg-purple-900/10 border border-purple-500/20 rounded-xl max-w-md w-full text-center hover:bg-purple-900/20 transition duration-200 cursor-pointer";
      linkDiv.innerHTML = `
        <div class="text-amber-400 font-bold mb-1">🔥 Special Sponsored Offer</div>
        <div class="text-sm text-slate-300 mb-3">Visit our sponsored link to explore hot rewards and support RewardHub!</div>
        <a href="${ad.adCode.match(/https?:\/\/[^\s"']+/)?.[0] || ad.adCode}" target="_blank" rel="noopener noreferrer" class="px-5 py-2 bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-600 hover:to-yellow-500 text-slate-950 font-bold rounded-lg text-xs shadow-lg transition duration-150">
          Open Sponsored Link
        </a>
      `;

      // Track clicks when user clicks link
      linkDiv.querySelector("a")?.addEventListener("click", () => {
        fetch(`/api/adsterra-ads/${ad.id}/click`, { method: "POST" }).catch(() => {});
      });

      containerRef.current.appendChild(linkDiv);
      return;
    }

    // Standard Banner Iframe setup
    const iframe = document.createElement("iframe");
    iframe.style.width = "100%";
    iframe.style.border = "none";
    iframe.style.overflow = "hidden";
    iframe.setAttribute("scrolling", "no");
    iframe.setAttribute("id", `adsterra-frame-${ad.id}`);

    const getEstimatedHeight = () => {
      switch (ad.adType) {
        case "Banner 728x90":
          return "90px";
        case "Banner 300x250":
          return "250px";
        case "Banner 160x600":
          return "600px";
        case "Banner 320x50":
          return "50px";
        case "Native Banner":
          return "120px";
        default:
          return "120px";
      }
    };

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
        iframe.style.height = getEstimatedHeight();
      }
    };

    iframe.onload = () => {
      setTimeout(adjustHeight, 350);
    };

    // Construct standard sandbox-safe wrapping document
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
          <div id="ad-target" style="width: 100%; display: flex; justify-content: center;">
            ${ad.adCode}
          </div>
          <script>
            // Listen for any interactions to report clicks
            document.body.addEventListener('click', () => {
              if (window.parent) {
                window.parent.postMessage({ type: 'adsterra-click', id: ${ad.id} }, '*');
              }
            });
            window.addEventListener('load', () => {
              if (window.parent) {
                try {
                  const h = document.body.scrollHeight;
                  window.parent.postMessage({ type: 'adsterra-resize', id: ${ad.id}, height: h }, '*');
                } catch(e){}
              }
            });
          </script>
        </body>
      </html>
    `;

    iframe.srcdoc = htmlContent;
    containerRef.current.appendChild(iframe);

    // Dynamic message handlers for resize and clicks
    const handleMessage = (event: MessageEvent) => {
      if (event.data && event.data.id === ad.id) {
        if (event.data.type === "adsterra-resize" && event.data.height > 0) {
          iframe.style.height = `${event.data.height}px`;
        }
        if (event.data.type === "adsterra-click") {
          fetch(`/api/adsterra-ads/${ad.id}/click`, { method: "POST" }).catch(() => {});
        }
      }
    };

    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("message", handleMessage);
    };
  }, [ad]);

  if (!ad) return null;

  // Let's hide direct links, popunders, social bars from visible structural panels on layout
  const isGlobalScriptAd = ["Popunder", "Social Bar", "Interstitial"].includes(ad.adType);

  if (isGlobalScriptAd) {
    return <div ref={containerRef} className="hidden" id={`adsterra-global-${ad.id}`} />;
  }

  return (
    <div
      className="w-full my-4 flex flex-col justify-center items-center overflow-hidden rounded-xl border border-purple-500/10 bg-purple-950/5 p-1.5"
      id={`adsterra-placement-${location.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <div className="text-[9px] font-mono tracking-widest text-purple-400/50 uppercase mb-1">
        Sponsored Adsterra {ad.adType}
      </div>
      <div ref={containerRef} className="w-full max-w-full flex justify-center"></div>
    </div>
  );
}
