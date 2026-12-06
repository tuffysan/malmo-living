/* Malmö Living – boendeinloggning. Laddas efter sidans befintliga skript. */
(() => {
  'use strict';
  document.title = 'Malmö Living';
  for (const old of document.querySelectorAll('link[rel="icon"],link[rel="shortcut icon"],link[rel="apple-touch-icon"]')) old.remove();
  for (const rel of ['icon','apple-touch-icon']) {
    const link = document.createElement('link');
    link.rel = rel; link.href = 'icon.png'; link.type = 'image/png';
    document.head.appendChild(link);
  }

  // Public Christmas giving card, independent of membership and payment processing.
  try { (() => {
    const scene=document.getElementById('scene');
    if(!scene || document.getElementById('ml-julgava')) return;
    const card=document.createElement('section');
    card.id='ml-julgava'; card.setAttribute('aria-labelledby','ml-julgava-title');
    card.innerHTML=`
      <style>
      #ml-julgava{margin:24px auto;padding:clamp(20px,4vw,36px);width:92%;max-width:1100px;border:2px solid #e8c98c;border-radius:24px;background:radial-gradient(ellipse at top,#ae3545,#781b2b 75%);color:#fff7e8;text-align:center;box-shadow:0 10px 28px #741b2926}
      #ml-julgava h2{font:700 clamp(26px,4vw,38px) Georgia,serif;color:#ffe4a8;margin:8px 0}
      #ml-julgava p{line-height:1.55;margin:10px auto;max-width:650px}
      #ml-julgava .ml-gift-art{font-size:48px;letter-spacing:8px}
      #ml-julgava .ml-gift-amounts{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin:16px 0}
      #ml-julgava button,#ml-julgava a{font:inherit;font-weight:700;border-radius:12px;padding:12px 18px;display:inline-block}
      #ml-julgava button{background:#fff7e8;color:#781b2b;border:2px solid transparent}
      #ml-julgava button[aria-pressed=true]{background:#f2d69b;border-color:#fff}
      #ml-julgava a{background:#f2d69b;color:#781b2b;text-decoration:none;margin:5px}
      #ml-julgava a:focus-visible,#ml-julgava button:focus-visible{outline:3px solid white;outline-offset:3px}
      #ml-julgava .ml-gift-number{font-size:24px;font-weight:700;letter-spacing:1px}
      #ml-julgava small{display:block;line-height:1.5;margin:12px auto;max-width:650px}

      #ml-julgava{box-sizing:border-box;width:92%;max-width:760px;padding:18px 14px;margin:18px auto;border-radius:18px;font-size:15px}
      #ml-julgava h2{font-size:clamp(21px,4vw,28px);line-height:1.2;margin:4px 0 10px}
      #ml-julgava p{font-size:15px;line-height:1.45;margin:7px auto}
      #ml-julgava .ml-gift-art{font-size:24px;letter-spacing:3px}
      #ml-julgava .ml-gift-amounts{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:10px auto;max-width:420px}
      #ml-julgava button,#ml-julgava a{font-size:13px;padding:9px 10px;border-radius:9px}
      #ml-julgava .ml-gift-amounts button{padding:9px 2px;white-space:nowrap;min-width:0}
      #ml-julgava .ml-gift-number{font-size:20px}
      #ml-julgava small{font-size:11px;margin:8px auto}
      #ml-julgava #ml-donation-total{font-size:26px;line-height:1.2;margin:5px 0}
      #ml-julgava #ml-donation-date{font-size:11px;margin:3px 0}
      #ml-julgava #ml-donation-date:empty,#ml-julgava #ml-gift-status:empty{display:none}
      </style>
      <div class="ml-gift-art" aria-hidden="true">✦ 🎁 ❤️ 🎄 ✦</div>
      <h2 id="ml-julgava-title">🎄 Tillsammans sprider vi julglädje</h2>
      <p>Julen handlar om värme, omtanke och gemenskap. Tillsammans på Malmö Living kan vi sprida lite extra julmagi till barnfamiljer genom Skåne Stadsmission.</p>
      <p>För den som vill bidra är varje gåva, liten som stor, varmt välkommen. ❤️</p>
      <div style="background:#fff7e8;color:#781b2b;border-radius:12px;padding:10px;margin:10px auto;max-width:420px"><strong>Vår gemensamma julinsamling</strong><p id="ml-donation-total" style="font-weight:800" role="status">Laddar…</p><p id="ml-donation-date"></p></div><p>Om du vill bidra finns några förslag här:</p>
      <div class="ml-gift-amounts" role="group" aria-label="Förslag på gåvobelopp">
      <button type="button" aria-pressed="false" data-gift="50">50 kr</button><button type="button" aria-pressed="true" data-gift="100">100 kr</button><button type="button" aria-pressed="false" data-gift="250">250 kr</button><button type="button" aria-pressed="false" data-gift="500">500 kr</button></div>
      <p>Du som vill ge via Swish kan välja <strong id="ml-gift-value">100 kr</strong> eller ett helt eget belopp.</p>
      <p class="ml-gift-number">900 32 52</p>
      <button type="button" id="ml-gift-copy">Kopiera Swishnummer</button>
      <p id="ml-gift-status" role="status"></p>
      <a href="https://www.skanestadsmission.se/ge-julgava/" target="_blank" rel="noopener noreferrer">❤️ Ge en julgåva hos Skåne Stadsmission</a>
      <a href="https://www.skanestadsmission.se/julklappsinsamling/" target="_blank" rel="noopener noreferrer">Lämna julklappar</a>
      <small>Kontrollera att mottagaren i Swish är Skåne Stadsmission innan du godkänner. Gåvor går direkt till organisationen. Malmö Living tar inte emot pengar och registrerar inga betalningar. Tack för att du är en del av vår gemenskap. God jul!</small>`;
    scene.insertAdjacentElement('afterend',card);
    (async()=>{const total=card.querySelector('#ml-donation-total');try{const c=window.ML_CONFIG;const res=await fetch(c.url+'/rest/v1/ml_donation_total?id=eq.1&select=amount_sek,updated_at',{headers:{apikey:c.key},cache:'no-store'});if(!res.ok)throw Error('HTTP '+res.status);const [row]=await res.json();total.textContent=row?.amount_sek==null?'0 kr':new Intl.NumberFormat('sv-SE',{style:'currency',currency:'SEK'}).format(row.amount_sek);if(row?.updated_at)card.querySelector('#ml-donation-date').textContent='Uppdaterat '+new Date(row.updated_at).toLocaleDateString('sv-SE');}catch{total.textContent='Beloppet kunde inte hämtas';}})();
    card.querySelectorAll('[data-gift]').forEach(btn=>btn.addEventListener('click',()=>{
      card.querySelectorAll('[data-gift]').forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
      card.querySelector('#ml-gift-value').textContent=btn.dataset.gift+' kr';
    }));
    card.querySelector('#ml-gift-copy').addEventListener('click',async()=>{
      const status=card.querySelector('#ml-gift-status');
      try{await navigator.clipboard.writeText('9003252');status.textContent='Swishnumret är kopierat.';}catch{status.textContent='Ange 900 32 52 manuellt i Swish.';}
    });
  })(); } catch (error) { console.warn('Julgåvokortet kunde inte laddas', error); }
  const cfg = window.ML_CONFIG || {};
  const kinds = ['greet','tree','help','recipe','pyntgallery','ml-rim-book'];
  const cache = window.communityCache = Object.fromEntries(kinds.map(kind => [kind, []]));
  let session = null;
  let member = false;
  const sessionKey = 'ml-session-v1';
  function saveSession() { try { if (session) sessionStorage.setItem(sessionKey,JSON.stringify(session)); else sessionStorage.removeItem(sessionKey); } catch {} }
  const inviteParams = new URLSearchParams(location.hash.slice(1));
  if (inviteParams.has('invite')) {
    const code=inviteParams.get('invite');
    if (/^[a-f0-9]{32}$/i.test(code)) { try { localStorage.setItem('ml-pending-invite',code); } catch {} }
    history.replaceState(null,'',location.pathname+location.search);
  }
  const redirect = 'https://tuffysan.github.io/malmo-living/';
  let busy = false;
  const endpoint = (cfg.url || '').replace(/\/$/, '');
  const $ = id => document.getElementById(id);
  const originalRead = window.communityRead;
  const ui = document.createElement('div');
  ui.id = 'ml-auth-root';
  ui.innerHTML = `
    <style>
      #ml-auth-open{position:fixed;right:20px;bottom:20px;z-index:2147483647;display:flex!important;visibility:visible!important;opacity:1!important;align-items:center;gap:9px;padding:13px 20px;border-radius:999px;border:2px solid #e6bf77;background:linear-gradient(135deg,#a21930,#751426);color:white;box-shadow:0 10px 28px #52161b55;font-weight:700;font-size:15px;cursor:pointer}
      #ml-auth-open:hover{filter:brightness(1.13);transform:translateY(-2px)}
      #ml-auth-open:focus-visible,#ml-auth-dialog button:focus-visible,#ml-auth-dialog input:focus-visible{outline:3px solid #d5a74d;outline-offset:3px}
      #ml-auth-dialog{width:min(92vw,460px);max-height:90dvh;padding:0;border:2px solid #e9c78e;border-radius:26px;background:#fffbf2;color:#25382e;box-shadow:0 22px 80px #17282188}
      #ml-auth-dialog::backdrop{background:#102b28aa;backdrop-filter:blur(5px)}
      #ml-auth-dialog .ml-auth-top{padding:27px 27px 19px;text-align:center;background:linear-gradient(155deg,#fff1d2,#f8e6e5)}
      #ml-auth-dialog .ml-auth-top h2{color:#8e1929;font:700 29px Georgia,serif;margin:6px 0}
      #ml-auth-dialog .ml-auth-top p{margin:8px 0 0;font-size:14px;line-height:1.55}
      #ml-auth-dialog .ml-auth-body{padding:23px 28px 29px}
      #ml-auth-dialog label{display:block;font-weight:700;font-size:14px;margin:12px 0 6px}
      #ml-auth-dialog input{width:100%;border:1px solid #c9b698;background:#fff;border-radius:12px;padding:12px 14px;font:inherit}
      #ml-auth-dialog [hidden]{display:none!important} #ml-auth-dialog button{cursor:pointer}
      #ml-auth-dialog .ml-auth-primary{width:100%;margin-top:19px;border:0;border-radius:13px;padding:13px;background:#a21930;color:white;font-weight:700;font-size:16px}
      #ml-auth-dialog .ml-auth-secondary{border:0;background:transparent;color:#8e1929;text-decoration:underline;padding:8px;font-weight:600}
      #ml-auth-dialog .ml-auth-close{position:absolute;right:13px;top:10px;border:0;border-radius:50%;width:36px;height:36px;background:#fff9;font-size:24px}
      #ml-auth-dialog #ml-auth-message{min-height:20px;margin-top:12px;font-size:14px;line-height:1.4}
      #ml-auth-dialog #ml-auth-message[data-error=true]{color:#a21930;font-weight:600}
      #ml-auth-dialog .ml-auth-actions{display:flex;justify-content:center;gap:4px;flex-wrap:wrap;margin-top:10px}
      #ml-auth-status{position:fixed;bottom:83px;right:20px;z-index:89;width:min(330px,90vw);border-radius:12px;padding:10px 13px;background:#fffaf0;color:#315341;border:1px solid #e4d3b9;box-shadow:0 5px 16px #2222;font-size:12px;line-height:1.4}
      #ml-auth-status:empty{display:none}
      @media(max-width:600px){#ml-auth-open{right:12px;bottom:12px}#ml-auth-status{right:12px;bottom:76px}}
    </style>
    <button id="ml-auth-open" type="button" aria-haspopup="dialog" aria-controls="ml-auth-dialog">🎄 Logga in</button>
    <div id="ml-auth-status" role="status" aria-live="polite"></div>
    <dialog id="ml-auth-dialog" aria-labelledby="ml-auth-title">
      <div class="ml-auth-top"><button class="ml-auth-close" id="ml-auth-close" type="button" aria-label="Stäng">×</button><div style="font-size:38px" aria-hidden="true">🏠🎄</div><h2 id="ml-auth-title">Välkommen hem!</h2><p>Logga in som boende i Malmö Living för att se och dela grannarnas julhälsningar, julrim och bilder.</p></div>
      <div class="ml-auth-body">
        <form id="ml-auth-form">
          <label for="ml-auth-email">E-postadress</label><input id="ml-auth-email" type="email" autocomplete="username" required>
          <label for="ml-auth-password">Lösenord</label><input id="ml-auth-password" type="password" autocomplete="current-password" required>
          <section id="ml-register-fields" hidden><label for="ml-register-name">För- och efternamn</label><input id="ml-register-name" autocomplete="name" maxlength="100"><label for="ml-register-code">Inbjudningskod</label><input id="ml-register-code" autocomplete="off"><label><input id="ml-register-terms" type="checkbox" style="width:auto"> Jag godkänner <a href="terms.html" target="_blank" rel="noopener">villkoren</a> och har läst <a href="privacy.html" target="_blank" rel="noopener">integritetspolicyn</a>.</label></section><button type="submit" class="ml-auth-primary" id="ml-auth-submit">Logga in</button>
        </form>
        <p id="ml-auth-message" role="status" aria-live="polite"></p>
        <div class="ml-auth-actions"><button type="button" class="ml-auth-secondary" id="ml-register-toggle">Skapa konto</button><button type="button" class="ml-auth-secondary" id="ml-auth-forgot">Glömt lösenord?</button><button type="button" class="ml-auth-secondary" id="ml-auth-logout" hidden>Logga ut</button></div>
        <p style="font-size:12px;text-align:center;color:#655b50;margin:17px 0 0">Endast för godkända boende. Kontakta ansvarig om du saknar medlemskap.<br><a href="privacy.html">Integritetspolicy</a> · <a href="terms.html">Villkor</a> · <a href="data-deletion.html">Dataradering</a></p>
      </div>
    </dialog>`;
  document.body.append(ui);
  // Keep a second, in-flow login entry in the navigation.
  const nav = document.querySelector('header nav') || document.querySelector('header');
  if (nav) {
    nav.style.setProperty('flex-wrap','wrap','important');
    const entry = document.createElement('button');
    entry.type = 'button';
    entry.id = 'ml-auth-nav';
    entry.textContent = 'Logga in';
    entry.style.cssText = 'background:#a21930;color:white;border:0;border-radius:20px;padding:10px 16px;display:inline-block!important;visibility:visible!important';
    entry.addEventListener('click', () => $('ml-auth-open').click());
    nav.style.setProperty('flex-wrap','wrap','important');
    nav.append(entry);
  }
  const loginButton = ui.querySelector('#ml-auth-open');
  document.body.append(loginButton);
  loginButton.style.setProperty('right','12px','important');
  loginButton.style.setProperty('bottom','12px','important');
  loginButton.style.setProperty('position','fixed','important');
  loginButton.style.setProperty('display','flex','important');
  loginButton.style.setProperty('z-index','2147483647','important');
  loginButton.hidden = false;
  loginButton.style.setProperty('visibility','visible','important');
  loginButton.style.setProperty('opacity','1','important');
  const dialog = $('ml-auth-dialog');
  const message = (text, error = false) => { $('ml-auth-message').textContent = text; $('ml-auth-message').dataset.error = String(error); };
  const status = text => { $('ml-auth-status').textContent = /kunde inte|väntar på medlemskap/i.test(text) ? text : ''; };
  const open = () => { if (!dialog.open) { if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open',''); } };
  $('ml-auth-open').addEventListener('click', open);
  $('ml-auth-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  let registering=false, recovering=false;
  function mode(value) {
    registering=value; recovering=false;
    $('ml-register-fields').hidden=!value;
    $('ml-register-name').required=value;
    $('ml-register-code').required=value;
    $('ml-register-terms').required=value;
    $('ml-auth-password').minLength=value?8:0;
    $('ml-auth-password').autocomplete=value?'new-password':'current-password';
    $('ml-auth-submit').textContent=value?'Skapa mitt konto':'Logga in';
    $('ml-register-toggle').textContent=value?'Har du redan konto? Logga in':'Skapa konto';
    $('ml-auth-forgot').hidden=value||!!session;
    if(value) $('ml-register-code').value=localStorage.getItem('ml-pending-invite')||'';
  }
  $('ml-register-toggle').onclick=()=>{mode(!registering);message('');};
  const buttonState = () => {
    $('ml-auth-open').textContent = session ? '🎄 Mitt boendekonto' : '🎄 Logga in';
    if ($('ml-auth-nav')) $('ml-auth-nav').textContent = session ? 'Mitt boendekonto' : 'Logga in';
    $('ml-auth-form').hidden = !!session;
    $('ml-register-toggle').hidden = !!session || recovering;
    $('ml-auth-forgot').hidden = !!session || registering;
    $('ml-auth-logout').hidden = !session;
  };
  async function request(path, options = {}, token) {
    if (!endpoint || !cfg.key) throw Error('Supabase är inte konfigurerat.');
    const response = await fetch(endpoint + path, { ...options, headers: { apikey:cfg.key, ...((token || session?.access_token || '').startsWith('sb_publishable_') || !(token || session?.access_token) ? {} : {Authorization:'Bearer ' + (token || session?.access_token)}), ...options.headers } });
    if (!response.ok) {
      let detail = '';
      try { const json = await response.json(); detail = json.msg || json.message || json.error_description || json.error || ''; } catch {}
      throw Error(detail || 'Servern avvisade anropet (' + response.status + ').');
    }
    return response;
  }
  async function renew() {
    if (!session?.refresh_token) throw Error('Logga in igen.');
    const response = await request('/auth/v1/token?grant_type=refresh_token', { method:'POST', headers:{ 'Content-Type':'application/json' }, body: JSON.stringify({refresh_token:session.refresh_token}) }, cfg.key);
    session = await response.json();
    saveSession();
  }
  async function authorized(path,options={}) {
    if (!session) throw Error('Logga in för att fortsätta.');
    if (session.expires_at && Date.now()/1000 > session.expires_at - 60) await renew();
    let response;
    try { response = await request(path,options); }
    catch (error) {
      if (/401|JWT|expired|invalid token/i.test(error.message) && session?.refresh_token) { await renew(); response = await request(path,options); }
      else throw error;
    }
    return response;
  }
  function refreshView() { if (typeof window.refresh === 'function') window.refresh(); }
  async function load() {
    member = false;
    for (const kind of kinds) cache[kind] = [];
    refreshView();
    member = (await (await authorized('/rest/v1/rpc/ml_is_member',{method:'POST',headers:{'Content-Type':'application/json'},body:'{}'})).json()) === true;
    if(!member && localStorage.getItem('ml-pending-invite')){
      try { if(await rpc('ml_redeem',{p_code:localStorage.getItem('ml-pending-invite')})===true){localStorage.removeItem('ml-pending-invite');member=(await rpc('ml_is_member'))===true;} } catch {}
    }
    if (!member) { await updatePanel(); status('Ditt konto väntar på medlemskap.'); message('Du är inloggad men behöver godkänt medlemskap. Kontakta administratören.'); open(); return; }
    const rows = await (await authorized('/rest/v1/posts?select=kind,payload&order=created_at.desc&limit=200')).json();
    for (const kind of kinds) cache[kind] = [];
    for (const row of rows) {
      if (!kinds.includes(row.kind) || !row.payload || typeof row.payload !== 'object') continue;
      const value = { ...row.payload };
      if (value.image_path) {
        try {
          const image = await authorized('/storage/v1/object/authenticated/community-images/' + encodeURI(value.image_path));
          const blob = await image.blob();
          if (['image/jpeg','image/png','image/webp'].includes(blob.type)) {
            value.image = await new Promise((resolve,reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(blob); });
          }
        } catch { delete value.image; }
      }
      cache[row.kind].push(value);
    }
    refreshView();
  }
  async function signOut() {
    if (session) try { await authorized('/auth/v1/logout', {method:'POST'}); } catch {}
    session = null;
    mode(false);
    saveSession();
    member = false;
    for (const kind of kinds) cache[kind] = [];
    buttonState(); message('Du är utloggad.'); refreshView(); status('Du är utloggad.');
  }
  $('ml-auth-logout').addEventListener('click', signOut);
  $('ml-auth-form').addEventListener('submit',async event => {
    event.preventDefault();
    const submit = $('ml-auth-submit');
    submit.disabled = true; message('Loggar in…');
    try {
      const email = $('ml-auth-email').value.trim();
      const password = $('ml-auth-password').value;
      if(recovering){
        await authorized('/auth/v1/user',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({password})});
        $('ml-auth-password').value=''; mode(false); buttonState(); await load(); message('Lösenordet är uppdaterat.'); return;
      }
      if(registering){
        const code=$('ml-register-code').value.trim();
        if(!/^[a-f0-9]{32}$/i.test(code)) throw Error('Ange en giltig inbjudningskod.');
        localStorage.setItem('ml-pending-invite',code);
        const response=await request('/auth/v1/signup?redirect_to='+encodeURIComponent(redirect),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,data:{full_name:$('ml-register-name').value.trim()}})},cfg.key);
        const data=await response.json();
        $('ml-auth-password').value='';
        mode(false);
        if(data.access_token){session=data;saveSession();buttonState();await load();if(member)dialog.close();}
        else message('Kontrollera din e-post och bekräfta adressen. Logga sedan in med ditt lösenord och använd inbjudningskoden.');
        return;
      }
      const result = await request('/auth/v1/token?grant_type=password', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})},cfg.key);
      const data = await result.json();
      if (!data.access_token || !data.user?.id) throw Error('Inloggningen kunde inte slutföras.');
      session = data;
      if (!session.expires_at && session.expires_in) session.expires_at = Math.floor(Date.now()/1000) + session.expires_in;
      saveSession();
      $('ml-auth-password').value = '';
      buttonState(); message('Välkommen! Du är inloggad.');
      await load();
      if (member) dialog.close();
    } catch (error) { message(error.message, true); }
    finally { submit.disabled = false; }
  });
  $('ml-auth-forgot').addEventListener('click', async () => {
    const email = $('ml-auth-email').value.trim();
    if (!email) { message('Ange din e-postadress först.',true); $('ml-auth-email').focus(); return; }
    try {
      await request('/auth/v1/recover?redirect_to='+encodeURIComponent(redirect), { method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})},cfg.key);
      message('Om adressen är registrerad skickas ett återställningsmejl.');
    } catch (error) { message(error.message,true); }
  });
  /* Befintliga menyer använder en global communityAdd-funktion. */
  window.communityAdd = async (kind, value) => {
    if (!kinds.includes(kind)) return false;
    if (!session) { open(); message('Logga in för att dela med grannarna.'); return false; }
    if (!member) { open(); message('Du behöver godkänt medlemskap.'); return false; }
    if (busy) return false;
    busy = true;
    let imagePath = null;
    try {
      let payload = typeof value === 'string' ? JSON.parse(value) : { ...value };
      if (!payload || typeof payload !== 'object' || Array.isArray(payload)) throw Error('Ogiltigt bidrag.');
      if (payload.image) {
        const image = await (await fetch(payload.image)).blob();
        const ext = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp'}[image.type];
        if (!ext || image.size > 1000000) throw Error('Bilden måste vara JPG, PNG eller WebP och högst 1 MB.');
        imagePath = session.user.id + '/' + crypto.randomUUID() + '.' + ext;
        await authorized('/storage/v1/object/community-images/' + imagePath, {method:'POST',headers:{'Content-Type':image.type},body:image});
        delete payload.image;
        payload.image_path = imagePath;
      }
      await authorized('/rest/v1/posts',{method:'POST',headers:{'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({kind,payload,owner:session.user.id})});
      cache[kind].unshift(payload.image_path ? {...payload,image:value.image} : payload);
      status('Ditt bidrag är publicerat.');
      return true;
    } catch (error) { alert('Kunde inte publicera: ' + error.message); return false; }
    finally { busy = false; }
  };
  window.communitySync = () => load().catch(error => status('Kunde inte uppdatera: ' + error.message));
  window.addEventListener('pageshow', () => { if (session) window.communitySync(); });
  async function completeAuthCallback() {
    const p = new URLSearchParams(location.hash.slice(1));
    if (!p.has('access_token') && !p.has('error')) return;
    history.replaceState(null,'',location.pathname + location.search);
    if (p.has('error')) { open(); message(p.get('error_description') || 'Inloggningen misslyckades.',true); return; }
    try {
      const token = p.get('access_token');
      const user = await (await request('/auth/v1/user',{},token)).json();
      if (!user.id) throw Error('Ogiltig session.');
      session = {access_token:token,refresh_token:p.get('refresh_token'),expires_at:Math.floor(Date.now()/1000)+Number(p.get('expires_in')||3600),user};
      saveSession(); buttonState(); if(p.get("type")==="recovery"){recovering=true;registering=false;open();$("ml-auth-form").hidden=false;$("ml-auth-email").value=user.email||"";$("ml-auth-password").minLength=8;$("ml-auth-password").autocomplete="new-password";$("ml-auth-submit").textContent="Spara nytt lösenord";$("ml-register-toggle").hidden=true;message("Välj ett nytt lösenord.");return;} await load();
    } catch (e) { await signOut(); open(); message(e.message,true); }
  }
  const panel = document.createElement('section');
  panel.hidden = true;
  panel.innerHTML = '<hr><h3>Medlemskap</h3><p id="ml-member-info"></p><form id="ml-invite-form"><label for="ml-invite-code">Inbjudningskod</label><input id="ml-invite-code" required autocomplete="off"><button class="ml-auth-primary">Lös in kod</button></form><button type="button" class="ml-auth-secondary" id="ml-check-member">Uppdatera medlemskap</button><section id="ml-admin" hidden><h3>Medlemsadministration</h3><p><a href="admin.html" style="color:#8e1929;font-weight:bold">Öppna administrationsportalen →</a></p><button type="button" class="ml-auth-secondary" id="ml-admin-refresh">Visa medlemmar</button><div id="ml-admin-list"></div></section>';
  $('ml-auth-message').before(panel);
  const rpc = async (name,args={}) => {
    const res = await authorized('/rest/v1/rpc/'+name,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(args)});
    const body = await res.text(); return body ? JSON.parse(body) : null;
  };
  async function updatePanel() {
    panel.hidden = !session;
    $('ml-admin').hidden = true;
    $('ml-admin-list').replaceChildren();
    $('ml-invites-list')?.replaceChildren();
    if (!session) return;
    $('ml-member-info').textContent = member ? 'Du är godkänd medlem.' : 'Du behöver godkänt medlemskap.';
    $('ml-invite-form').hidden = member;
    if (!member) $('ml-invite-code').value = localStorage.getItem('ml-pending-invite') || $('ml-invite-code').value;
    try { $('ml-admin').hidden = (await rpc('ml_is_admin')) !== true; } catch { $('ml-admin').hidden = true; }
  }
  $('ml-auth-open').addEventListener('click',()=>updatePanel());
  $('ml-check-member').addEventListener('click',async()=>{try{await load();await updatePanel();}catch(e){message(e.message,true);}});
  $('ml-invite-form').addEventListener('submit',async e=>{
    e.preventDefault(); const btn=e.currentTarget.querySelector('button'); btn.disabled=true;
    try { if(await rpc('ml_redeem',{p_code:$('ml-invite-code').value.trim()})!==true) throw Error('Koden kunde inte lösas in.'); $('ml-invite-code').value=''; localStorage.removeItem('ml-pending-invite'); await load(); await updatePanel(); message(member?'Medlemskapet är aktivt.':'Koden har lösts in.'); } catch(e){message(e.message,true);} finally{btn.disabled=false;}
  });
  async function listMembers(){
    const list=$('ml-admin-list'); list.replaceChildren();
    if(await rpc('ml_is_admin')!==true) throw Error('Administratörsbehörighet krävs.');
    const rows=await rpc('ml_list_members');
    for(const row of rows){
      const item=document.createElement('div'); item.style.cssText='padding:10px 0;border-bottom:1px solid #d5b698;overflow-wrap:anywhere';
      const label=document.createElement('div'); label.textContent=(row.email||row.user_id)+' — '+(row.admin?'Administratör':row.approved?'Godkänd':'Ej godkänd'); item.append(label);
      if(!row.admin && row.user_id!==session.user.id){
        const btn=document.createElement('button'); btn.type='button';btn.className='ml-auth-secondary';btn.textContent=row.approved?'Återkalla':'Godkänn';
        btn.addEventListener('click',async()=>{if(!confirm(btn.textContent+' medlemskapet?'))return;btn.disabled=true;try{await rpc('ml_approve',{p_user:row.user_id,p_approved:!row.approved});await listMembers();}catch(e){message(e.message,true);btn.disabled=false;}});item.append(btn);
      } list.append(item);
    }
  }
  const invites=document.createElement('section');
  invites.innerHTML='<hr><h3>Inbjudningar</h3><form id="ml-create-invite"><label for="ml-days">Giltighet (dagar)</label><input id="ml-days" type="number" min="1" max="90" value="7" required><label for="ml-uses">Antal användningar</label><input id="ml-uses" type="number" min="1" max="500" value="1" required><button class="ml-auth-primary">Skapa kod</button></form><button type="button" class="ml-auth-secondary" id="ml-invites-refresh">Visa inbjudningar</button><div id="ml-invites-list"></div>';
  $('ml-admin').append(invites);
  async function listInvites(){
    const list=$('ml-invites-list');list.replaceChildren();
    for(const row of await rpc('ml_list_invites')){
      const item=document.createElement('div');item.style.cssText='padding:10px 0;overflow-wrap:anywhere;border-bottom:1px solid #d5b698';
      const label=document.createElement('p');label.textContent=row.code+' — '+row.remaining+' kvar — '+new Date(row.expires_at).toLocaleString('sv-SE');item.append(label);
      for(const action of ['Kopiera','Återkalla']){
        const btn=document.createElement('button');btn.type='button';btn.className='ml-auth-secondary';btn.textContent=action;
        btn.onclick=async()=>{try{if(action==='Kopiera'){await navigator.clipboard.writeText(row.code);message('Koden kopierad.');}else if(confirm('Återkalla koden?')){await rpc('ml_revoke_invite',{p_code:row.code});await listInvites();}}catch(e){message(e.message,true);}};item.append(btn);
      }list.append(item);
    }
  }
  $('ml-create-invite').addEventListener('submit',async e=>{e.preventDefault();const btn=e.currentTarget.querySelector('button');btn.disabled=true;try{const code=await rpc('ml_create_invite',{p_days:Number($('ml-days').value),p_uses:Number($('ml-uses').value)});message('Ny kod: '+code);await listInvites();}catch(e){message(e.message,true);}finally{btn.disabled=false;}});
  $('ml-invites-refresh').addEventListener('click',()=>listInvites().catch(e=>message(e.message,true)));
  $('ml-auth-logout').addEventListener('click',()=>$('ml-invites-list').replaceChildren());
  $('ml-admin-refresh').addEventListener('click',()=>listMembers().catch(e=>message(e.message,true)));
  $('ml-auth-logout').addEventListener('click',()=>{panel.hidden=true;$('ml-admin-list').replaceChildren();});
  $('ml-admin-refresh').hidden=true;
  invites.hidden=true;
  buttonState();
  async function restore() {
    const p = new URLSearchParams(location.hash.slice(1));
    if (p.has('access_token') || p.has('error')) { await completeAuthCallback(); return; }
    try { session = JSON.parse(sessionStorage.getItem(sessionKey) || 'null'); if (!session) return; buttonState(); await load(); } catch { await signOut(); }
  }
  restore().then(()=>{if(localStorage.getItem('ml-pending-invite')&&!member){open();if(!session){mode(true);message('Skapa konto eller logga in för att använda din inbjudan.');}}});
  status('');
})();

// Anonymous page and feature views; no visitor identity is stored.
(()=>{
 const c=window.ML_CONFIG;if(!c?.url||!c?.key)return;
 const names={calendar:'Julkalender',events:'Aktiviteter',greet:'Julhälsningar',photo:'Julpynt',recipe:'Julrecept',recycle:'Återvinning',safe:'Trygg jul',tips:'Information',tree:'Julgran',quiz:'Julquiz',help:'Grannhjälp',santa:'Tomtens hörna',rim:'Rimstugan'};
 function record(feature){try{fetch(c.url.replace(/\/$/,'')+'/rest/v1/ml_visit_events',{method:'POST',headers:{apikey:c.key,...(c.key.startsWith('sb_publishable_')?{}:{Authorization:'Bearer '+c.key}),'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({id:crypto.randomUUID(),page_name:'Startsidan',feature_name:feature})}).then(r=>{if(!r.ok)console.warn('Besöksregistrering:',r.status)}).catch(()=>{});}catch{}}
 record('Hem');
 const original=window.show;
 if(typeof original==='function')window.show=function(k,...args){const result=original.apply(this,[k,...args]);if(Object.prototype.hasOwnProperty.call(names,k))record(names[k]);return result;};
})();
