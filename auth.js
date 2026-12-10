(() => {
  const modal = document.getElementById('auth-modal');
  const form = document.getElementById('auth-form');
  const message = document.getElementById('auth-message');
  const submit = document.getElementById('auth-submit');
  const logout = document.getElementById('auth-logout');
  const title = document.getElementById('auth-title');
  const open = document.getElementById('open-auth');
  let mode = 'login';
  let client = null;
  const config = window.FWS_AUTH_CONFIG || {};
  const configured = config.supabaseUrl && config.supabaseAnonKey && !config.supabaseUrl.includes('YOUR_') && !config.supabaseAnonKey.includes('YOUR_');
  if (configured && window.supabase) { client = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey); window.FWS_SUPABASE = client; }

  function showModal(){ modal.classList.add('open'); modal.setAttribute('aria-hidden','false'); document.body.style.overflow='hidden'; message.textContent = client ? '' : 'Login setup pending: connect a free Supabase project to activate secure accounts.'; }
  function hideModal(){ modal.classList.remove('open'); modal.setAttribute('aria-hidden','true'); document.body.style.overflow=''; }
  function setMode(next){ mode=next; document.querySelectorAll('[data-auth-mode]').forEach(b=>b.classList.toggle('active',b.dataset.authMode===mode)); title.innerHTML=mode==='login'?'WELCOME<br><em>BACK.</em>':'JOIN THE<br><em>COMMUNITY.</em>'; submit.innerHTML=(mode==='login'?'LOG IN':'CREATE ACCOUNT')+' <span>↗</span>'; document.getElementById('auth-password').autocomplete=mode==='login'?'current-password':'new-password'; message.textContent=''; }
  open?.addEventListener('click',e=>{e.preventDefault();showModal()});
  document.querySelectorAll('[data-close-auth]').forEach(el=>el.addEventListener('click',hideModal));
  document.querySelectorAll('[data-auth-mode]').forEach(el=>el.addEventListener('click',()=>setMode(el.dataset.authMode)));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')hideModal()});
  function setUser(user){ window.dispatchEvent(new CustomEvent('fws-auth-changed', { detail: { user: user || null } })); if(user){open.textContent='MY ACCOUNT';open.classList.add('auth-user');message.textContent='Signed in as '+user.email;logout.hidden=false;form.hidden=true;document.querySelector('.auth-tabs').hidden=true;title.innerHTML="YOU'RE<br><em>IN.</em>"; } else {open.textContent='LOG IN';open.classList.remove('auth-user');logout.hidden=true;form.hidden=false;document.querySelector('.auth-tabs').hidden=false;setMode('login');} }
  if(client){client.auth.getSession().then(({data})=>{if(data.session)setUser(data.session.user)});client.auth.onAuthStateChange((_event,session)=>setUser(session?.user||null));}
  form.addEventListener('submit',async e=>{e.preventDefault();if(!client){message.textContent='To activate login, add your Supabase URL and anon key in auth-config.js. See README.txt.';return;} const email=document.getElementById('auth-email').value.trim();const password=document.getElementById('auth-password').value;submit.disabled=true;submit.textContent='PLEASE WAIT…';message.textContent='';try{let result;if(mode==='signup')result=await client.auth.signUp({email,password});else result=await client.auth.signInWithPassword({email,password});if(result.error)throw result.error;if(mode==='signup'&&!result.data.session)message.textContent='Account created. Check your email to confirm your address, then log in.';else message.textContent='You are now signed in.';}catch(err){message.textContent=err.message||'Something went wrong. Please try again.';}finally{submit.disabled=false;submit.innerHTML=(mode==='login'?'LOG IN':'CREATE ACCOUNT')+' <span>↗</span>';}});
  logout.addEventListener('click',async()=>{if(client)await client.auth.signOut();setUser(null);message.textContent='You have been logged out.';});
})();
