const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');
if (toggle && nav) {
  toggle.addEventListener('click', () => {
    const isOpen = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  }));
}
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

// FitWithSumant cloud workout journal (Supabase)
(() => {
  const form = document.getElementById('workout-log-form');
  const list = document.getElementById('workout-log-list');
  const dateInput = document.getElementById('log-date');
  if (!form || !list || !dateInput) return;

  const localDate = new Date();
  dateInput.value = `${localDate.getFullYear()}-${String(localDate.getMonth()+1).padStart(2,'0')}-${String(localDate.getDate()).padStart(2,'0')}`;
  let currentUser = null;
  let loading = false;

  function status(message) {
    list.replaceChildren();
    const p = document.createElement('p');
    p.className = 'empty-state';
    p.textContent = message;
    list.appendChild(p);
  }
  function addLogRow(log) {
    const row = document.createElement('div');
    row.className = 'log-entry';
    const details = document.createElement('div');
    const name = document.createElement('strong');
    name.textContent = log.exercise;
    const meta = document.createElement('small');
    meta.textContent = `${log.workout_date}${log.notes ? ' · ' + log.notes : ''}`;
    details.append(name, meta);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.setAttribute('aria-label', 'Delete workout');
    remove.textContent = '×';
    remove.addEventListener('click', () => deleteLog(log.id, row, remove));
    row.append(details, remove);
    list.appendChild(row);
  }
  async function loadLogs() {
    const db = window.FWS_SUPABASE;
    if (!db || !currentUser) {
      status('Sign in to save and view your private cloud workout journal.');
      return;
    }
    if (loading) return;
    loading = true;
    status('Loading your workouts…');
    const { data, error } = await db.from('workout_logs')
      .select('id, workout_date, exercise, notes, created_at')
      .eq('user_id', currentUser.id)
      .order('workout_date', { ascending: false })
      .order('created_at', { ascending: false });
    loading = false;
    if (error) { status(`Could not load workouts: ${error.message}`); return; }
    list.replaceChildren();
    if (!data || data.length === 0) { status('No workouts saved yet. Add your first workout above.'); return; }
    data.forEach(addLogRow);
  }
  async function deleteLog(id, row, button) {
    const db = window.FWS_SUPABASE;
    if (!db || !currentUser) return;
    button.disabled = true;
    const { error } = await db.from('workout_logs').delete().eq('id', id).eq('user_id', currentUser.id);
    if (error) { button.disabled = false; status(`Could not delete workout: ${error.message}`); return; }
    row.remove();
    if (!list.querySelector('.log-entry')) status('No workouts saved yet. Add your first workout above.');
  }
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const db = window.FWS_SUPABASE;
    if (!db || !currentUser) {
      status('Please log in first. Use the LOG IN button at the top of the website.');
      return;
    }
    const save = form.querySelector('button[type="submit"]');
    const exercise = document.getElementById('log-exercise').value.trim();
    const notes = document.getElementById('log-notes').value.trim();
    if (!exercise) return;
    save.disabled = true;
    const original = save.textContent;
    save.textContent = 'SAVING…';
    const { error } = await db.from('workout_logs').insert({
      user_id: currentUser.id,
      workout_date: dateInput.value,
      exercise,
      notes
    });
    save.disabled = false;
    save.textContent = original;
    if (error) { status(`Could not save workout: ${error.message}`); return; }
    document.getElementById('log-exercise').value = '';
    document.getElementById('log-notes').value = '';
    await loadLogs();
  });

  window.addEventListener('fws-auth-changed', event => {
    currentUser = event.detail?.user || null;
    loadLogs();
  });
  if (!window.FWS_SUPABASE) status('Cloud journal setup is not complete. Check auth-config.js and refresh the page.');
  else window.FWS_SUPABASE.auth.getSession().then(({ data }) => {
    currentUser = data.session?.user || null;
    loadLogs();
  });
})();
