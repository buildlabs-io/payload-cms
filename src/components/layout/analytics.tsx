import { Analytics } from "@vercel/analytics/react";
import Script from "next/script";

import appConfig from "@/lib/core/config";

// Google Analytics and Google Ads share one gtag.js: either ID loads it, and each gets its own config line.
const gtagIds = [appConfig.GOOGLE_ANALYTICS, appConfig.GOOGLE_ADS].filter(
  Boolean,
);

export default function AnalyticsLayout() {
  if (process.env.NODE_ENV === "development") return null;

  return (
    <>
      {/* Vercel serves this script only on its own hosting; elsewhere it is a 404. */}
      {process.env.VERCEL && <Analytics />}

      {gtagIds.length > 0 && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gtagIds[0]}`}
            strategy="afterInteractive"
          />
          <Script id="gtag" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());${gtagIds.map((id) => `gtag('config','${id}');`).join("")}`}
          </Script>
        </>
      )}

      {appConfig.TIKTOK_PIXEL && (
        <Script
          id="tiktok-pixel"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
!function (w, d, t) {
  w.TiktokAnalyticsObject = t;
  var ttq = (w[t] = w[t] || []);
  ttq.methods = ["page","track","identify","instances","debug","on","off","once","ready","setUserProperties","set","reset"];
  ttq.setAndDefer = function(t, e){ t[e] = function(){ t.push([e].concat(Array.prototype.slice.call(arguments,0))) } };
  for (var i = 0; i < ttq.methods.length; i++) { ttq.setAndDefer(ttq, ttq.methods[i]); }
  ttq.instance = function(t){ var e = ttq._i[t] || []; ttq._i[t] = e;
    for (var i=0; i < ttq.methods.length; i++){ ttq.setAndDefer(e, ttq.methods[i]); }
    return e;
  };
  ttq.load = function(e,n){
    var i="https://analytics.tiktok.com/i18n/pixel/events.js";
    ttq._i = ttq._i || {};
    ttq._i[e] = [];
    ttq._i[e]._u = i;
    ttq._t = ttq._t || {};
    ttq._t[e] = +new Date;
    var o = d.createElement("script");
    o.type="text/javascript";
    o.async = true;
    o.src = i + "?sdkid=" + e + "&lib=" + t;
    var a = d.getElementsByTagName("script")[0];
    a.parentNode.insertBefore(o,a);
  };
  ttq.load('${appConfig.TIKTOK_PIXEL}');
  ttq.page();
}(window, document, 'ttq');
`,
          }}
        />
      )}

      {appConfig.META_PIXEL && (
        <>
          <Script
            id="meta-pixel"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `
!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${appConfig.META_PIXEL}');
fbq('track', 'PageView');
`,
            }}
          />
          <noscript>
            <img
              alt=""
              height="1"
              width="1"
              style={{ display: "none" }}
              src={`https://www.facebook.com/tr?id=${appConfig.META_PIXEL}&ev=PageView&noscript=1`}
            />
          </noscript>
        </>
      )}
    </>
  );
}
