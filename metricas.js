(() => {
  const id = 'G-E0TWZY057X';
  const key = 'enge.analytics.v1';
  const disabled = 'ga-disable-' + id;
  let loaded = false;
  function preference() {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      if (data && data.until > Date.now()) return data.allowed;
    } catch {}
    return null;
  }
  const panel = document.createElement('aside');
  panel.className = 'enge-consent';
  panel.setAttribute('aria-label', 'Cookies de análise');
  panel.innerHTML = '<p>Podemos usar o Google Analytics para medir visitas e cliques de contato? A escolha é opcional. <a href="privacidade-lgpd.html#site">Saiba mais</a></p><div><button type="button">Recusar</button><button type="button">Aceitar</button></div>';
  document.body.append(panel);
  const settings = document.querySelector('.enge-settings');
  settings.addEventListener('click', () => {
    panel.hidden = false;
    panel.querySelector('button').focus();
  });
  function tag() { window.dataLayer.push(arguments); }
  function apply(allowed) {
    panel.hidden = allowed !== null;
    window[disabled] = allowed !== true;
    if (allowed !== true) {
      for (const item of document.cookie.split(';')) {
        const name = item.split('=')[0].trim();
        if (/^_ga(?:_|$)/.test(name)) {
          for (const scope of ['', '; Domain=somosengeia.com.br']) {
            document.cookie = name + '=; Max-Age=0; Path=/' + scope;
          }
        }
      }
      return;
    }
    if (loaded || location.hostname !== 'somosengeia.com.br') return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = tag;
    tag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    tag('set',{page_location:location.origin + location.pathname,allow_google_signals:false,allow_ad_personalization_signals:false});
    tag('js',new Date());
    tag('config',id,{
      page_location:location.origin + location.pathname,
      page_referrer:document.referrer ? new URL(document.referrer).origin : '',
      allow_google_signals:false, allow_ad_personalization_signals:false,
      cookie_expires:15552000, cookie_update:false, cookie_flags:'SameSite=Lax;Secure'
    });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(script);
  }
  panel.querySelectorAll('button').forEach((button,i) => button.addEventListener('click', () => {
    const allowed = i === 1;
    try { localStorage.setItem(key, JSON.stringify({allowed,until:Date.now()+15552000000})); } catch {}
    apply(allowed);
  }));
  window.addEventListener('storage',e => { if (!e.key || e.key === key) apply(preference()); });
  window.addEventListener('pageshow',e => { if (e.persisted) apply(preference()); });
  function contact(method) {
    if (loaded && !window[disabled]) tag('event','contact_click',{method});
  }
  document.addEventListener('click',e => {
    const link = e.target.closest('a[href]');
    if (link?.protocol === 'mailto:') contact('email');
    else if (link?.hostname === 'wa.me') contact('whatsapp');
  });
  document.addEventListener('enge-contact',e => {
    if (['email','whatsapp'].includes(e.detail)) contact(e.detail);
  });
  document.addEventListener('enge-lead',()=>{
    if(loaded && !window[disabled])tag('event','generate_lead',{method:'site'});
  });
  apply(preference());
})();
