/* Malmö Living – boendeinloggning. Laddas efter sidans befintliga skript. */
(() => {
  'use strict';
  const cfg = window.ML_CONFIG || {};
  const kinds = ['greet','tree','help','recipe','pyntgallery','ml-rim-book'];
  const cache = window.communityCache = Object.fromEntries(kinds.map(kind => [kind, []]));
  let session = null;
  let busy = false;
  let member = false;
  let admin = false;
  const endpoint = (cfg.url || '').replace(/\/$/, '');
  const $ = id => document.getElementById(id);
  const originalRead = window.communityRead;
  const ui = document.createElement('div');
  ui.id = 'ml-auth-root';
  ui.innerHTML = `
    <style>
      #ml-auth-open{position:fixed;right:20px;bottom:20px;z-index:90;display:flex;align-items:center;gap:9px;padding:13px 20px;border-radius:999px;border:2px solid #e6bf77;background:linear-gradient(135deg,#a21930,#751426);color:white;box-shadow:0 10px 28px #52161b55;font-weight:700;font-size:15px;cursor:pointer}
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
      #ml-auth-dialog button{cursor:pointer}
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
        <button id="ml-facebook" type="button" class="ml-auth-primary" style="background:#1877f2">Logga in med Facebook</button><div id="ml-profile"></div><form id="ml-invite" hidden><label for="ml-code">Medlemskod</label><input id="ml-code" required maxlength="128"><button class="ml-auth-primary">Ansök om medlemskap</button></form><div id="ml-admin"></div><form id="ml-auth-form">
          <label for="ml-auth-email">E-postadress</label><input id="ml-auth-email" type="email" autocomplete="username" required>
          <label for="ml-auth-password">Lösenord</label><input id="ml-auth-password" type="password" autocomplete="current-password" required>
          <button type="submit" class="ml-auth-primary" id="ml-auth-submit">Logga in</button>
        </form>
        <p id="ml-auth-message" role="status" aria-live="polite"></p>
        <div class="ml-auth-actions"><button type="button" class="ml-auth-secondary" id="ml-auth-forgot">Glömt lösenord?</button><button type="button" class="ml-auth-secondary" id="ml-auth-logout" hidden>Logga ut</button></div>
        <p style="font-size:12px;text-align:center;color:#655b50;margin:17px 0 0">Endast för godkända boende. <a href="./privacy.html">Integritet</a> · <a href="./terms.html">Villkor</a> · <a href="./data-deletion.html">Radera konto</a></p>
      </div>
    </dialog>`;
  document.body.append(ui);
  const footer = document.createElement('footer');
  footer.setAttribute('aria-label','Information om Malmö Living');
  footer.style.cssText='padding:24px 16px 110px;text-align:center;background:#173d32;color:#fff4d8;font:14px/1.8 system-ui';
  footer.innerHTML='<strong>Malmö Living · God jul!</strong><nav aria-label="Juridisk information"><a style="color:inherit" href="./privacy.html">Integritetspolicy</a> · <a style="color:inherit" href="./terms.html">Användarvillkor</a> · <a style="color:inherit" href="./data-deletion.html">Dataradering</a></nav>';
  document.body.append(footer);
  const dialog = $('ml-auth-dialog');
  const message = (text, error = false) => { $('ml-auth-message').textContent = text; $('ml-auth-message').dataset.error = String(error); };
  const status = text => { $('ml-auth-status').textContent = text; };
  const open = () => { if (!dialog.open) dialog.showModal(); };
  $('ml-auth-open').addEventListener('click', open);
  $('ml-auth-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  const buttonState = () => {
    $('ml-facebook').hidden = !!session;
    $('ml-invite').hidden = !session || member;
    $('ml-profile').textContent = session ? (session.user?.user_metadata?.full_name || session.user?.email || 'Boende') : '';
    if (!session || !admin) $('ml-admin').replaceChildren();
    $('ml-auth-open').textContent = session ? '🎄 Mitt boendekonto' : '🎄 Logga in';
    $('ml-auth-form').hidden = !!session;
    $('ml-auth-forgot').hidden = !!session;
    $('ml-auth-logout').hidden = !session;
  };
  async function request(path, options = {}, token) {
    if (!endpoint || !cfg.key) throw Error('Supabase är inte konfigurerat.');
    const response = await fetch(endpoint + path, { ...options, headers: { apikey:cfg.key, Authorization:'Bearer ' + (token || session?.access_token || cfg.key), ...options.headers } });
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
  async function rpc(name, body={}) { return (await authorized('/rest/v1/rpc/'+name,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})).json(); }
  async function load() {
    if (!session) return;
    member = await rpc('ml_is_member'); admin = await rpc('ml_is_admin'); buttonState();
    if (!member) { for(const kind of kinds) cache[kind]=[]; refreshView(); open(); message('Ange medlemskod eller invänta administratörens godkännande.'); return; }
    if(admin) await showAdmin();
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
    status('Grannarnas bidrag är uppdaterade.');
  }
  async function signOut() {
    if (session) try { await authorized('/auth/v1/logout', {method:'POST'}); } catch {}
    session = null; member = false; admin = false;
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
      const result = await request('/auth/v1/token?grant_type=password', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password})},cfg.key);
      const data = await result.json();
      if (!data.access_token || !data.user?.id) throw Error('Inloggningen kunde inte slutföras.');
      session = data;
      if (!session.expires_at && session.expires_in) session.expires_at = Math.floor(Date.now()/1000) + session.expires_in;
      $('ml-auth-password').value = '';
      buttonState(); message('Välkommen! Du är inloggad.');
      await load();
      if(member) dialog.close();
    } catch (error) { message(error.message, true); }
    finally { submit.disabled = false; }
  });
  $('ml-auth-forgot').addEventListener('click', async () => {
    const email = $('ml-auth-email').value.trim();
    if (!email) { message('Ange din e-postadress först.',true); $('ml-auth-email').focus(); return; }
    try {
      await request('/auth/v1/recover', { method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})},cfg.key);
      message('Om adressen är registrerad skickas ett återställningsmejl.');
    } catch (error) { message(error.message,true); }
  });
  /* Befintliga menyer använder en global communityAdd-funktion. */
  window.communityAdd = async (kind, value) => {
    if (!kinds.includes(kind)) return false;
    if (!session || !member) { open(); message('Logga in och bli godkänd för att dela med grannarna.'); return false; }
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
  $('ml-facebook').onclick = async () => {
    try {
      const bytes=crypto.getRandomValues(new Uint8Array(32));
      const b64=a=>btoa(String.fromCharCode(...a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
      const verifier=b64(bytes);
      const challenge=b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
      sessionStorage.setItem('ml-pkce',verifier);
      const redirect=new URL('./',location.href).href;
      location.assign(endpoint+'/auth/v1/authorize?'+new URLSearchParams({provider:'facebook',redirect_to:redirect,code_challenge:challenge,code_challenge_method:'s256',scopes:'email'}));
    } catch(e){message(e.message,true);}
  };
  $('ml-invite').onsubmit=async e=>{e.preventDefault();try{const ok=await rpc('ml_redeem',{p_code:$('ml-code').value.trim()});message(ok?'Ansökan mottagen. Invänta godkännande.':'Koden är ogiltig eller ansökan finns redan.',!ok);$('ml-code').value='';}catch(e){message(e.message,true);}};
  async function showAdmin(){
    const root=$('ml-admin');root.replaceChildren();
    const rows=await rpc('ml_list_members');
    for(const row of rows){const line=document.createElement('p');line.textContent=(row.email||row.user_id)+' – '+(row.approved?'Godkänd':'Väntar')+' ';if(!row.admin){const b=document.createElement('button');b.type='button';b.textContent=row.approved?'Spärra':'Godkänn';b.onclick=async()=>{try{await authorized('/rest/v1/rpc/ml_approve',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({p_user:row.user_id,p_approved:!row.approved})});await showAdmin();}catch(e){message(e.message,true);}};line.append(b);}root.append(line);}
  }
  async function finishOAuth(){
    const url=new URL(location.href),code=url.searchParams.get('code'),verifier=sessionStorage.getItem('ml-pkce');
    if(url.searchParams.has('error')) { open(); message('Facebook-inloggningen avbröts eller misslyckades.',true); return; }
    if(!code||!verifier)return;
    sessionStorage.removeItem('ml-pkce');url.searchParams.delete('code');history.replaceState(null,'',url);
    try{session=await (await request('/auth/v1/token?grant_type=pkce',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({auth_code:code,code_verifier:verifier})},cfg.key)).json();if(!session.access_token || !session.user?.id) { session=null; throw Error('Inloggningen kunde inte slutföras.'); } buttonState();await load();}catch(e){open();message(e.message,true);}
  }
  buttonState();finishOAuth();
  status(endpoint && cfg.key ? 'Logga in för att läsa grannarnas bidrag.' : 'Supabase saknar konfiguration.');
})();
