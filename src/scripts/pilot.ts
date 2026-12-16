import { createClient, type Session } from '@supabase/supabase-js';
import outlines from '../data/pilot-curriculum.json';

type CatalogItem = { id: number; title: string; quiz?: boolean };
type Chapter = { title: string; items: CatalogItem[] };
const catalog: Record<string, Chapter[]> = outlines;
const lessonSlot = (id: number) => 'pilot-institute:' + id;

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
  completed_on: string | null;
  starter_slot: string | null;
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
let courseAward: string | undefined;
let catalogSlot: string | undefined;
const courseSlot = (course: string) => 'course-completion:' + course;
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
    day: !courseAward && !catalogSlot,
    course: ['Study block', 'Lesson', 'Topic'].includes(kind),
    amount: financial,
    minutes: ['Study block', 'Flight journal'].includes(kind),
    done: trackable(kind),
    completed_on:
      (Boolean(courseAward) || sections['Course progress'].includes(kind)) &&
      field('done').checked,
  })) {
    field(name).disabled = !visible;
    field(name).closest('label')!.hidden =
      !visible || (name === 'course' && !!catalogSlot);
  }
  field('amount').required = financial;
  field('completed_on').required = !field('completed_on').disabled;
}
function openEntry(
  entry?: Entry,
  course?: string,
  award = false,
  item?: CatalogItem,
) {
  form.reset();
  catalogSlot = item ? lessonSlot(item.id) : undefined;
  courseAward = award ? course : undefined;
  editing = entry;
  draftId = entry?.id ?? crypto.randomUUID();
  choices('kind', award ? ['Milestone'] : sections[section]);
  field('kind').closest('label')!.hidden = award || !!item;
  field('title').closest('label')!.hidden = award || !!item;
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
    field('completed_on').value = entry.completed_on ?? '';
    field('amount').value = entry.cents ? String(entry.cents / 100) : '';
  } else {
    field('day').value =
      section === 'Weekly plan' &&
      (today() < monday || today() > shift(monday, 6))
        ? monday
        : today();
  }
  if (course) field('course').value = course;
  if (item) {
    field('title').value = item.title;
    if (!entry?.done) {
      field('done').checked = true;
      field('completed_on').value = today();
    }
  }
  if (award) {
    field('title').value = 'Complete ' + course;
    if (!entry?.done) {
      field('done').checked = true;
      field('completed_on').value = today();
    }
  }
  fields();
  el('editTitle').textContent =
    item?.title ?? courseAward ?? (entry ? 'Edit entry' : 'New entry');
  el('editError').textContent = '';
  el('remove').hidden = !entry;
  dialog.showModal();
  field(award || item ? 'completed_on' : 'title').focus();
}
function chapterChecklist(
  course: string,
  chapter: Chapter,
  saved: Map<string | null, Entry>,
  open: boolean,
) {
  const details = document.createElement('details');
  details.className = 'curriculum-chapter';
  details.dataset.chapter = course + ':' + chapter.title;
  details.open = open;
  const heading = document.createElement('summary');
  const count = chapter.items.filter(
    (item) => saved.get(lessonSlot(item.id))?.done,
  ).length;
  heading.textContent =
    chapter.title + ' · ' + count + '/' + chapter.items.length;
  details.append(heading);
  function showItems() {
    if (!details.open || details.childElementCount > 1) return;
    const list = document.createElement('ul');
    for (const item of chapter.items) {
      const entry = saved.get(lessonSlot(item.id));
      const row = document.createElement('li');
      const body = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = item.title;
      const meta = document.createElement('small');
      meta.textContent = [
        item.quiz ? 'Quiz' : '',
        entry?.done
          ? 'Completed' +
            (entry.completed_on ? ' ' + dateLabel(entry.completed_on) : '')
          : 'Incomplete',
      ]
        .filter(Boolean)
        .join(' · ');
      body.append(title, meta);
      const action = document.createElement('button');
      action.textContent = entry?.done ? 'Edit completion' : 'Mark complete';
      action.setAttribute('aria-label', action.textContent + ': ' + item.title);
      action.onclick = () => openEntry(entry, course, false, item);
      row.append(body, action);
      list.append(row);
    }
    details.append(list);
  }
  details.ontoggle = showItems;
  showItems();
  return details;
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
  const curriculum = section === 'Course progress';
  el('add').hidden = curriculum;
  const list = records.filter(
    (r) =>
      !r.starter_slot?.startsWith('course-completion:') &&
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
  el('summary').hidden = curriculum;
  el('records').replaceChildren();
  const expanded = new Set(
    [
      ...el('curriculum').querySelectorAll<HTMLDetailsElement>('details[open]'),
    ].map((d) => d.dataset.chapter),
  );
  el('curriculum').replaceChildren();
  if (curriculum) {
    for (const course of courses) {
      const entries = list.filter((r) => r.course === course);
      const chapters = catalog[course];
      const saved = new Map(entries.map((r) => [r.starter_slot, r]));
      const slots = new Set(
        chapters.flatMap((ch) => ch.items.map((item) => lessonSlot(item.id))),
      );
      const custom = entries.filter((r) => !slots.has(r.starter_slot ?? ''));
      const milestone = records.find(
        (r) => r.starter_slot === courseSlot(course),
      );
      const group = document.createElement('section');
      group.className = 'course-group';
      const heading = document.createElement('h3');
      heading.textContent = course;
      const progress = document.createElement('p');
      const status = milestone?.done
        ? 'Completed' +
          (milestone.completed_on
            ? ' ' + dateLabel(milestone.completed_on)
            : '')
        : 'Incomplete';
      progress.textContent =
        status +
        ' · ' +
        entries.filter((r) => r.done).length +
        ' of ' +
        (slots.size + custom.length) +
        ' tracked items complete';
      const add = document.createElement('button');
      add.textContent = 'Add lesson or topic';
      add.onclick = () => openEntry(undefined, course);
      const complete = document.createElement('button');
      complete.textContent = milestone?.done
        ? 'Edit course completion'
        : 'Mark course complete';
      complete.onclick = () => openEntry(milestone, course, true);
      const actions = document.createElement('div');
      actions.className = 'actions';
      actions.append(add, complete);
      const items = document.createElement('ul');
      items.append(...custom.map(recordRow));
      group.append(heading, progress, actions);
      for (const chapter of chapters)
        group.append(
          chapterChecklist(
            course,
            chapter,
            saved,
            expanded.has(course + ':' + chapter.title),
          ),
        );
      group.append(items);
      el('curriculum').append(group);
    }
  } else el('records').append(...list.map(recordRow));
}
function recordRow(r: Entry) {
  const row = document.createElement('li'),
    body = document.createElement('div');
  const meta = document.createElement('small'),
    title = document.createElement('strong'),
    notes = document.createElement('p');
  meta.textContent = [
    dateLabel(r.day),
    r.kind,
    section !== 'Course progress' && r.course,
    r.done && r.completed_on && 'Completed ' + dateLabel(r.completed_on),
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
          .update({
            done: !r.done,
            revision: r.revision + 1,
            ...(sections['Course progress'].includes(r.kind) && {
              completed_on: r.done ? null : today(),
            }),
          })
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
}
let guestRequest = 0;
const guestLessons = new Map(
  Object.entries(catalog).flatMap(([course, chapters]) =>
    chapters.flatMap(chapter => chapter.items.map(item =>
      [item.id, {title: item.title, path: course + ' › ' + chapter.title}] as const))),
);
function showGuestLesson(card: 'next' | 'last', id: unknown) {
  const lesson = typeof id === 'number' ? guestLessons.get(id) : undefined;
  const empty = card === 'next' ? 'No remaining curriculum items.' : 'No curriculum lessons completed yet.';
  el(card + 'Lesson').textContent = lesson?.title ?? (id === null ? empty : 'Lesson details unavailable.');
  el(card + 'Path').textContent = lesson?.path ?? '';
}
async function refreshGuest() {
  const ticket = ++guestRequest;
  const result = await db?.rpc('pilot_guest_progress');
  if (ticket !== guestRequest) return;
  const totals = result?.data;
  const available =
    !result?.error &&
    [
      totals?.flight_minutes,
      totals?.lessons_completed,
      totals?.milestones_completed,
    ].every((n) => Number.isSafeInteger(n) && n >= 0);
  el('flightTime').textContent = available
    ? Math.floor(totals.flight_minutes / 60) +
      'h ' +
      (totals.flight_minutes % 60) +
      'm'
    : '—';
  el('lessonsDone').textContent = available
    ? String(totals.lessons_completed)
    : '—';
  el('milestonesDone').textContent = available
    ? String(totals.milestones_completed)
    : '—';
  showGuestLesson('next', available ? totals.next_lesson_id : undefined);
  showGuestLesson('last', available ? totals.last_lesson_id : undefined);
  el('guestStatus').textContent = available
    ? ''
    : 'Training totals are currently unavailable.';
}
el('share').hidden = false;
el('share').onclick = async () => {
  const link = document.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  )!.href;
  try {
    await navigator.clipboard.writeText(link);
    el('shareStatus').textContent = 'Progress link copied.';
  } catch {
    el('shareStatus').textContent = 'Share this link: ' + link;
  }
};
async function refresh() {
  void refreshGuest();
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
  } else {
    void refreshGuest();
    status(
      user
        ? 'This account is not the planner owner. Sign in with the owner account.'
        : '',
    );
  }
}
if (db) {
  login.querySelector('button')!.disabled = false;
  db.auth.onAuthStateChange((_event, session) => {
    // Leave the auth callback before making authenticated database calls.
    setTimeout(() => sessionChanged(session), 0);
  });
} else {
  void refreshGuest();
  status('Supabase is not configured. Owner sign-in is unavailable.');
}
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
field('done').onchange = () => {
  fields();
  if (!field('completed_on').disabled && !field('completed_on').value)
    field('completed_on').value = today();
};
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
  el('desk').inert = true;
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
    el('desk').inert = false;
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
      ...((courseAward ||
        sections['Course progress'].includes(value('kind'))) && {
        completed_on: field('done').checked ? value('completed_on') : null,
      }),
    };
    const query = editing
      ? db!
          .from('pilot_records')
          .update({ ...row, revision: editing.revision + 1 })
          .eq('id', editing.id)
          .eq('revision', editing.revision)
      : courseAward || catalogSlot
        ? db!.from('pilot_records').insert({
            ...row,
            id: draftId,
            starter_slot: catalogSlot ?? courseSlot(courseAward!),
          })
        : db!
            .from('pilot_records')
            .upsert(
              { ...row, id: draftId },
              { onConflict: 'id', ignoreDuplicates: true },
            );
    const { data, error } = await query.select('id');
    if (catalogSlot && error?.code === '23505') {
      await refresh();
      throw Error(
        'This curriculum item was saved on another device. Cancel and reopen it to see the latest progress.',
      );
    }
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
    const { error } = await db!.from('pilot_records').upsert(blocks, {
      onConflict: 'owner_id,starter_slot',
      ignoreDuplicates: true,
    });
    if (error) throw error;
  });
