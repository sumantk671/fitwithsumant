(() => {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.nav');
  toggle?.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });
  nav?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle?.setAttribute('aria-expanded', 'false');
  }));
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  // Training journal: cloud-synced per signed-in user; local-only fallback when signed out.
  const form = document.getElementById('workout-log-form');
  const list = document.getElementById('workout-log-list');
  if (!form || !list) return;
  const dateInput = document.getElementById('log-date');
  const exerciseInput = document.getElementById('log-exercise');
  const notesInput = document.getElementById('log-notes');
  let status = document.getElementById('workout-log-status');
  if (!status) {
    status = document.createElement('p');
    status.id = 'workout-log-status';
    status.className = 'auth-message';
    form.insertAdjacentElement('afterend', status);
  }
  if (dateInput && !dateInput.value) dateInput.value = new Date().toISOString().slice(0, 10);

  const cfg = window.FWS_AUTH_CONFIG || {};
  const isConfigured = window.supabase && cfg.supabaseUrl && cfg.supabaseAnonKey &&
    !String(cfg.supabaseUrl).includes('YOUR_') && !String(cfg.supabaseAnonKey).includes('YOUR_');
  const db = isConfigured ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
  let currentUser = null;
  let busy = false;
  const localKey = 'fws_training_log_v1';
  const localRead = () => { try { return JSON.parse(localStorage.getItem(localKey) || '[]'); } catch { return []; } };
  const localWrite = rows => localStorage.setItem(localKey, JSON.stringify(rows));
  const say = text => { status.textContent = text; };

  function render(rows) {
    list.replaceChildren();
    if (!rows.length) {
      const empty = document.createElement('p');
      empty.className = 'empty-state';
      empty.textContent = 'Your training entries will appear here.';
      list.append(empty);
      return;
    }
    rows.forEach(row => {
      const item = document.createElement('div');
      item.className = 'log-entry';
      const details = document.createElement('div');
      const name = document.createElement('strong');
      name.textContent = row.exercise;
      const meta = document.createElement('small');
      meta.textContent = `${row.workout_date || row.date || ''}${row.notes ? ' · ' + row.notes : ''}`;
      details.append(name, meta);
      const remove = document.createElement('button');
      remove.type = 'button'; remove.textContent = '×'; remove.setAttribute('aria-label', 'Delete workout');
      remove.addEventListener('click', () => removeEntry(row));
      item.append(details, remove);
      list.append(item);
    });
  }

  async function loadEntries() {
    if (db && currentUser) {
      say('Loading your private cloud workout history…');
      const { data, error } = await db.from('workout_logs').select('id, workout_date, exercise, notes, created_at').order('workout_date', { ascending: false }).order('created_at', { ascending: false });
      if (error) { say(`Cloud history could not load: ${error.message}. Check the Supabase SQL and RLS policies.`); render([]); return; }
      say('Cloud sync is active. Your entries are private to your account.');
      render(data || []);
    } else {
      render(localRead());
      say(db ? 'Log in to save workouts to your account and access them on other devices.' : 'Cloud sync is not configured. Entries are saved only in this browser.');
    }
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy) return;
    const workout = {
      workout_date: dateInput.value,
      exercise: exerciseInput.value.trim(),
      notes: notesInput.value.trim()
    };
    if (!workout.workout_date || !workout.exercise) { say('Please enter a date and exercise/workout.'); return; }
    busy = true;
    const button = form.querySelector('button[type="submit"]');
    if (button) { button.disabled = true; button.textContent = 'SAVING…'; }
    try {
      if (db && currentUser) {
        const { error } = await db.from('workout_logs').insert({ ...workout, user_id: currentUser.id });
        if (error) throw error;
        say('Workout saved securely to your account.');
        form.reset(); dateInput.value = new Date().toISOString().slice(0, 10);
        await loadEntries();
      } else {
        const rows = localRead();
        rows.unshift({ ...workout, id: (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())) });
        localWrite(rows);
        say('Workout saved on this browser only. Log in and configure cloud sync to access it on other devices.');
        render(rows);
        form.reset(); dateInput.value = new Date().toISOString().slice(0, 10);
      }
    } catch (error) { say(`Could not save workout: ${error.message || 'Please try again.'}`); }
    finally { busy = false; if (button) { button.disabled = false; button.innerHTML = 'SAVE WORKOUT <span>↗</span>'; } }
  });

  async function removeEntry(row) {
    if (!confirm('Delete this workout entry?')) return;
    if (db && currentUser) {
      const { error } = await db.from('workout_logs').delete().eq('id', row.id);
      if (error) { say(`Could not delete entry: ${error.message}`); return; }
      say('Workout entry deleted.'); await loadEntries();
    } else {
      const rows = localRead().filter(item => item.id !== row.id);
      localWrite(rows); render(rows); say('Workout entry deleted from this browser.');
    }
  }

  if (db) {
    db.auth.getSession().then(({ data }) => { currentUser = data.session?.user || null; loadEntries(); });
    db.auth.onAuthStateChange((_event, session) => { currentUser = session?.user || null; loadEntries(); });
  } else loadEntries();
})();
