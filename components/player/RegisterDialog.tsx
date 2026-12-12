'use client';
import { useRef, useState } from 'react';
import { Modal } from '@/components/Modal';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import { CONSENT_VERSION, PRIVACY_CONTACT } from '@/lib/config';
import { signOut, type Player } from './usePlayer';

// Same range as the players.age check in the database.
const MIN_AGE = 13;
const MAX_AGE = 120;

type Field = 'name' | 'phone' | 'age' | 'gender' | 'consent';
type Values = Record<Field, string>;

// Basic checks; the database re-checks the same rules.
const PHONE_CHARS_RE = /^\+?[0-9\s().-]+$/;

function check(field: Field, v: Values): string {
  switch (field) {
    case 'name':
      return v.name.trim() ? '' : 'Enter your name.';
    case 'phone': {
      const p = v.phone.trim();
      if (!p) return ''; // optional
      if (!PHONE_CHARS_RE.test(p)) return 'Use digits only, with an optional + and spaces or dashes.';
      const digits = p.replace(/\D/g, '').length;
      return digits >= 7 && digits <= 15 ? '' : 'A phone number has 7 to 15 digits.';
    }
    case 'age': {
      const a = v.age.trim();
      if (!a) return 'Enter your age.';
      if (!/^\d+$/.test(a)) return 'Enter your age as a whole number, like 27.';
      const n = Number(a);
      if (n < MIN_AGE) return `You must be ${MIN_AGE} or older to join.`;
      return n <= MAX_AGE ? '' : 'Enter a real age.';
    }
    case 'gender':
      return v.gender ? '' : 'Choose an option.';
    case 'consent':
      return v.consent ? '' : 'Please agree to the privacy notice to continue.';
  }
}
const FIELDS: Field[] = ['name', 'phone', 'age', 'gender', 'consent'];

/** Country from the visitor's IP, via the hosting platform's header (app/api/geo). Null if unknown. */
async function ipCountry(): Promise<string | null> {
  try {
    const { country } = (await (await fetch('/api/geo')).json()) as { country: string | null };
    return country;
  } catch { return null; }
}

/** Profile for a signed-in account. The email isn't asked: it's saved from the account. */
export function RegisterDialog({ userId, email, defaultName = '', onDone }: {
  userId: string; email: string; defaultName?: string; onDone: (p: Player) => void;
}) {
  const [values, setValues] = useState<Values>({
    name: defaultName, phone: '', age: '', gender: '', consent: '',
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null);

  const set = (field: Field, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    // Clear a shown error as soon as the field becomes valid.
    if (errors[field]) setErrors((e) => ({ ...e, [field]: check(field, { ...values, [field]: value }) }));
  };
  const blur = (field: Field) => setErrors((e) => ({ ...e, [field]: check(field, values) }));

  const fieldProps = (field: Field) => ({
    name: field,
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': errors[field] ? `${field}-err` : undefined,
    onBlur: () => blur(field),
  });
  const err = (field: Field) => errors[field] ? <span className="field-error" id={`${field}-err`}>{errors[field]}</span> : null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const all = Object.fromEntries(FIELDS.map((f) => [f, check(f, values)])) as Record<Field, string>;
    setErrors(all);
    const firstBad = FIELDS.find((f) => all[f]);
    if (firstBad) {
      form.current?.querySelector<HTMLElement>(`[name="${firstBad}"]`)?.focus();
      return;
    }
    setBusy(true); setFormError('');
    const country = await ipCountry();
    const { data, error } = await getSupabaseBrowser().from('players').insert({
      id: userId,
      name: values.name.trim(),
      email: email.toLowerCase(),
      phone: values.phone.trim().replace(/\s+/g, ' ') || null,
      age: Number(values.age.trim()),
      gender: values.gender,
      country,
      consent_version: CONSENT_VERSION,
    }).select('id, name').single();
    setBusy(false);
    if (error) { console.warn('[playtest] register failed', error); setFormError('Could not save your details. Please try again.'); return; }
    onDone(data as Player);
  }

  return (
    <Modal labelledBy="reg-title">
      <h2 id="reg-title">Join the playtest</h2>
      <p className="lede">Tell us a little about yourself before you play. It takes 30 seconds.</p>
      <form ref={form} className="form" noValidate onSubmit={submit}>
        <label>Name
          <input {...fieldProps('name')} value={values.name} onChange={(e) => set('name', e.target.value)}
            maxLength={100} autoComplete="name" autoFocus />
          {err('name')}
        </label>
        <label>Phone number (optional)
          <input {...fieldProps('phone')} value={values.phone} onChange={(e) => set('phone', e.target.value)}
            type="tel" inputMode="tel" maxLength={32} autoComplete="tel" placeholder="+63 912 345 6789" />
          {err('phone')}
        </label>
        <div className="row">
          <label>Age
            <input {...fieldProps('age')} value={values.age}
              onChange={(e) => set('age', e.target.value.replace(/\D/g, '').slice(0, 3))}
              type="text" inputMode="numeric" pattern="[0-9]*" maxLength={3} required
              aria-required="true" autoComplete="off" placeholder="e.g. 27" />
            {err('age')}
          </label>
          <label>Gender
            <select {...fieldProps('gender')} value={values.gender} onChange={(e) => set('gender', e.target.value)}>
              <option value="">Select…</option>
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="non_binary">Non-binary</option>
              <option value="prefer_not">Prefer not to say</option>
            </select>
            {err('gender')}
          </label>
        </div>
        <label className="consent">
          <input type="checkbox" {...fieldProps('consent')} onBlur={undefined} checked={!!values.consent}
            onChange={(e) => set('consent', e.target.checked ? 'yes' : '')} />
          <span>
            <strong>Privacy. </strong>
            We store these details, your approximate country (from your internet connection), and how you play (time played, sessions, how far you get, and your ratings) to
            judge which game prototypes to develop. Only our team sees it. We don&apos;t sell or share it, and you can
            ask us to delete it at any time: {PRIVACY_CONTACT}.
            {err('consent') && <><br />{err('consent')}</>}
          </span>
        </label>
        <p className="error" role="alert">{formError}</p>
        <div className="actions">
          <button className="linkbtn" type="button" onClick={signOut}>Not you? Sign out</button>
          <button className="btn primary" type="submit" disabled={busy}>Start playing</button>
        </div>
      </form>
    </Modal>
  );
}
