import { createClient, type Session } from '@supabase/supabase-js';

const sections = {
  'Weekly plan': ['Study block'],
  'Course progress': ['Lesson', 'Topic'],
  'Flight log': ['Milestone', 'Flight journal'],
  Money: ['Savings', 'Spending'],
  Notebook: ['Question', 'Practice note', 'Next step'],
};
type Section = keyof typeof sections;
const courses = [
  'Private Pilot Made Easy',
  'Radio Communications Made Easy',
  'Checkride Made Easy',
];
const trackable = (kind: string) =>
  !['Savings', 'Spending', 'Flight journal'].includes(kind);
type Entry = {
  id: string;
  revision: number;
  kind: string;
  day: string;
  course: string | null;
  title: string;
  notes: string;
  done: boolean;
  minutes: number | null;
  cents: number | null;
};
const el = <T extends HTMLElement = HTMLElement>(id: string) =>
  document.getElementById(id) as T;
const login = el<HTMLFormElement>('login');
const form = el<HTMLFormElement>('editForm');
const dialog = el<HTMLDialogElement>('editor');
const field = (name: string) =>
  form.elements.namedItem(name) as HTMLInputElement;
const status = (message: string) => {
  el('status').textContent = message;
};
const today = () =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/New_York',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
const shift = (day: string, delta: number) => {
  const date = new Date(day + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate() + delta);
  return date.toISOString().slice(0, 10);
};
const dateLabel = (day: string) =>
  new Date(day + 'T12:00:00Z').toLocaleDateString('en-US', {
    timeZone: 'UTC',
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
const money = (cents: number) =>
  (cents / 100).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
const url = import.meta.env.PUBLIC_SUPABASE_URL;
const key = import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const db =
  URL.canParse(url) &&
  new URL(url).protocol === 'https:' &&
  key?.startsWith('sb_publishable_')
    ? createClient(url, key, { auth: { detectSessionInUrl: false } })
    : null;
let owner = '';
let records: Entry[] = [];
let section: Section = 'Weekly plan';
let monday = shift(
  today(),
  -((new Date(today() + 'T12:00Z').getUTCDay() + 6) % 7),
);
let editing: Entry | undefined;
let draftId = '';
let request = 0;
let writing = false;
const choices = (name: string, values: string[]) => {
  (form.elements.namedItem(name) as HTMLSelectElement).replaceChildren(
    ...values.map((value) => new Option(value, value)),
  );
};
function fields() {
  const kind = field('kind').value;
  const financial = sections.Money.includes(kind);
  for (const [name, visible] of Object.entries({
    course: ['Study block', 'Lesson', 'Topic'].includes(kind),
    amount: financial,
    minutes: ['Study block', 'Flight journal'].includes(kind),
    done: trackable(kind),
  })) {
    field(name).disabled = !visible;
    field(name).closest('label')!.hidden = !visible;
  }
  field('amount').required = financial;
}
function openEntry(entry?: Entry) {
  form.reset();
  editing = entry;
  draftId = entry?.id ?? crypto.randomUUID();
  choices('kind', sections[section]);
  choices('course', courses);
  if (entry) {
    for (const name of [
      'kind',
      'day',
      'course',
      'title',
      'notes',
      'minutes',
    ] as const)
      field(name).value = String(entry[name] ?? '');
    field('done').checked = entry.done;
    field('amount').value = entry.cents ? String(entry.cents / 100) : '';
  } else {
    field('day').value =
      section === 'Weekly plan' &&
      (today() < monday || today() > shift(monday, 6))
        ? monday
        : today();
  }
  fields();
  el('editTitle').textContent = entry ? 'Edit entry' : 'New entry';
  el('editError').textContent = '';
  el('remove').hidden = !entry;
  dialog.showModal();
  field('title').focus();
}
function render() {
  const weekly = section === 'Weekly plan';
  el('weekNav').hidden = !weekly;
  el('heading').textContent = section;
  el('add').textContent = weekly ? 'Add study block' : 'Add entry';
  el('week').textContent =
    dateLabel(monday) + ' – ' + dateLabel(shift(monday, 6));
  for (const button of el('sections').querySelectorAll('button'))
    button.setAttribute(
      'aria-current',
      button.textContent === section ? 'page' : 'false',
    );
  const list = records.filter(
    (r) =>
      sections[section].includes(r.kind) &&
      (!weekly || (r.day >= monday && r.day <= shift(monday, 6))),
  );
  if (section === 'Flight log' || section === 'Money') list.reverse();
  let summary = list.length ? list.length + ' entries' : 'No entries yet.';
  if (weekly)
    summary = list.length
      ? list.filter((r) => r.done).length +
        ' of ' +
        list.length +
        ' blocks complete · ' +
        list.reduce((sum, r) => sum + (r.minutes || 0), 0) +
        ' minutes planned'
      : 'Start with three short study blocks or add your own.';
  if (section === 'Course progress')
    summary = courses
      .map((course) => {
        const items = list.filter((r) => r.course === course);
        return (
          course +
          ': ' +
          items.filter((r) => r.done).length +
          '/' +
          items.length
        );
      })
      .join(' · ');
  if (section === 'Money') {
    const sum = (kind: string) =>
      list
        .filter((r) => r.kind === kind)
        .reduce((n, r) => n + (r.cents || 0), 0);
    summary =
      'Saved ' +
      money(sum('Savings')) +
      ' · Spent ' +
      money(sum('Spending')) +
      ' · Available ' +
      money(sum('Savings') - sum('Spending'));
  }
  el('summary').textContent = summary;
  el('records').replaceChildren(
    ...list.map((r) => {
      const row = document.createElement('li'),
        body = document.createElement('div');
      const meta = document.createElement('small'),
        title = document.createElement('strong'),
        notes = document.createElement('p');
      meta.textContent = [
        dateLabel(r.day),
        r.kind,
        r.course,
        r.minutes && r.minutes + ' min',
        r.cents && money(r.cents),
      ]
        .filter(Boolean)
        .join(' · ');
      title.textContent = (r.done ? '✓ ' : '') + r.title;
      notes.textContent = r.notes;
      body.append(meta, title, notes);
      const edit = document.createElement('button');
      edit.textContent = 'Edit';
      edit.setAttribute('aria-label', 'Edit ' + r.title);
      edit.onclick = () => openEntry(r);
      if (trackable(r.kind)) {
        const toggle = document.createElement('button');
        toggle.textContent = r.done ? 'Reopen' : 'Complete';
        toggle.setAttribute('aria-label', toggle.textContent + ' ' + r.title);
        toggle.onclick = () =>
          void write(async () => {
            const { data, error } = await db!
              .from('pilot_records')
              .update({ done: !r.done, revision: r.revision + 1 })
              .eq('id', r.id)
              .eq('revision', r.revision)
              .select('id');
            if (error) throw error;
            if (!data.length) {
              await refresh();
              throw Error(
                'Entry changed on another device. Review its current status.',
              );
            }
          });
        const actions = document.createElement('div');
        actions.className = 'actions';
        actions.append(toggle, edit);
        row.append(body, actions);
      } else row.append(body, edit);
      return row;
    }),
  );
}
async function refresh() {
  if (!db || !owner) return;
  const ticket = ++request,
    loaded: Entry[] = [];
  for (let offset = 0; ; offset += 200) {
    const { data, error } = await db
      .from('pilot_records')
      .select('*')
      .eq('owner_id', owner)
      .order('day')
      .order('id')
      .range(offset, offset + 199);
    if (ticket !== request) return;
    if (error) {
      status('Could not load planner: ' + error.message);
      return;
    }
    loaded.push(...(data as Entry[]));
    if (data.length < 200) break;
  }
  records = loaded;
  render();
  status('');
}
function sessionChanged(session: Session | null) {
  const user = session?.user;
  const next = user?.app_metadata.planner_owner === true ? user.id : '';
  if (next && owner === next) return;
  owner = next;
  request++;
  records = [];
  editing = undefined;
  dialog.close();
  form.reset();
  render();
  el('gate').hidden = !!owner;
  el('desk').hidden = !owner;
  if (owner) {
    status('Loading planner…');
    void refresh();
  } else
    status(
      user
        ? 'This account is not the planner owner. Sign in with the owner account.'
        : '',
    );
}
if (db) {
  login.querySelector('button')!.disabled = false;
  db.auth.onAuthStateChange((_event, session) => {
    // Leave the auth callback before making authenticated database calls.
    setTimeout(() => sessionChanged(session), 0);
  });
} else status('Supabase is not configured. Owner sign-in is unavailable.');
login.onsubmit = async (event) => {
  event.preventDefault();
  if (!db) return;
  const values = new FormData(login);
  login.querySelector('button')!.disabled = true;
  const { error } = await db.auth.signInWithPassword({
    email: String(values.get('email')).trim(),
    password: String(values.get('password')),
  });
  login.querySelector('button')!.disabled = false;
  if (error) status(error.message);
  else login.reset();
};
el('logout').onclick = async () => {
  const result = await db?.auth.signOut({ scope: 'local' });
  if (result?.error) status(result.error.message);
};
for (const name of Object.keys(sections) as Section[]) {
  const button = document.createElement('button');
  button.textContent = name;
  button.onclick = () => {
    section = name;
    render();
  };
  el('sections').append(button);
}
el('add').onclick = () => openEntry();
el('cancel').onclick = () => dialog.close();
field('kind').onchange = fields;
el('prev').onclick = () => {
  monday = shift(monday, -7);
  render();
};
el('next').onclick = () => {
  monday = shift(monday, 7);
  render();
};
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) void refresh();
});
window.addEventListener('focus', () => void refresh());
// Also pick up writes from a second device while this tab remains open.
setInterval(() => {
  if (!document.hidden) void refresh();
}, 30000);

async function write(operation: () => Promise<void>) {
  if (writing || !owner) return;
  const actor = owner;
  writing = true;
  const controls = [
    ...form.querySelectorAll('button'),
    el<HTMLButtonElement>('starter'),
  ];
  controls.forEach((b) => (b.disabled = true));
  try {
    await operation();
    if (owner === actor) {
      dialog.close();
      await refresh();
    }
  } catch (error) {
    const message =
      error && typeof error === 'object' && 'message' in error
        ? String(error.message)
        : 'Save failed; try again.';
    if (owner === actor) {
      if (dialog.open) el('editError').textContent = message;
      else status(message);
    }
  } finally {
    writing = false;
    controls.forEach((b) => (b.disabled = false));
  }
}
dialog.oncancel = (event) => {
  if (writing) event.preventDefault();
};
form.onsubmit = (event) => {
  event.preventDefault();
  void write(async () => {
    const value = (name: string) => field(name).value.trim();
    const row = {
      owner_id: owner,
      kind: value('kind'),
      title: value('title'),
      day: value('day'),
      notes: value('notes'),
      course: field('course').disabled ? null : value('course'),
      minutes:
        field('minutes').disabled || !value('minutes')
          ? null
          : Number(value('minutes')),
      cents: field('amount').disabled
        ? null
        : Math.round(Number(value('amount')) * 100),
      done: !field('done').disabled && field('done').checked,
    };
    const query = editing
      ? db!
          .from('pilot_records')
          .update({ ...row, revision: editing.revision + 1 })
          .eq('id', editing.id)
          .eq('revision', editing.revision)
      : db!
          .from('pilot_records')
          .upsert(
            { ...row, id: draftId },
            { onConflict: 'id', ignoreDuplicates: true },
          );
    const { data, error } = await query.select('id');
    if (error) throw error;
    if (editing && !data.length) {
      await refresh();
      throw Error(
        'This entry changed on another device. Cancel and reopen it to edit the latest version.',
      );
    }
  });
};
el('remove').onclick = () => {
  const row = editing;
  if (!row || !confirm('Delete this entry?')) return;
  void write(async () => {
    const { data, error } = await db!
      .from('pilot_records')
      .delete()
      .eq('id', row.id)
      .eq('revision', row.revision)
      .select('id');
    if (error) throw error;
    if (!data.length) {
      await refresh();
      throw Error('Entry changed. Cancel and reopen it before deleting.');
    }
  });
};
el('starter').onclick = () =>
  void write(async () => {
    const blocks = [
      {
        day: 1,
        minutes: 25,
        title: 'After work: study one ground school lesson',
      },
      { day: 3, minutes: 20, title: 'After work: rehearse a radio exchange' },
      { day: 5, minutes: 40, title: 'Weekend: practice an oral exam topic' },
    ].map((block, i) => ({
      ...block,
      owner_id: owner,
      kind: 'Study block',
      day: shift(monday, block.day),
      course: courses[i],
      starter_slot: monday + ':' + i,
    }));
    const { error } = await db!
      .from('pilot_records')
      .upsert(blocks, {
        onConflict: 'owner_id,starter_slot',
        ignoreDuplicates: true,
      });
    if (error) throw error;
  });
