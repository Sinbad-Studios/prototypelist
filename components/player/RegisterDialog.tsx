'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Modal } from '@/components/Modal';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import { CONSENT_VERSION, PRIVACY_CONTACT } from '@/lib/config';
import type { Player } from './usePlayer';

const COUNTRY_CODES = 'AF AX AL DZ AS AD AO AI AQ AG AR AM AW AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BQ BA BW BV BR IO BN BG BF BI CV KH CM CA KY CF TD CL CN CX CC CO KM CG CD CK CR CI HR CU CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR GF PF TF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT HM VA HN HK HU IS IN ID IR IQ IE IM IL IT JM JP JE JO KZ KE KI KP KR KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MH MQ MR MU YT MX FM MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU NF MK MP NO OM PK PW PS PA PG PY PE PH PN PL PT PR QA RE RO RU RW BL SH KN LC MF PM VC WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA GS SS ES LK SD SR SJ SE CH SY TW TJ TZ TH TL TG TK TO TT TN TR TM TC TV UG UA AE GB US UM UY UZ VU VE VN VG VI WF EH YE ZM ZW'.split(' ');
const AGES = Array.from({ length: 90 - 13 + 1 }, (_, i) => 13 + i);
const DEFAULT_AGE = '18';

type Field = 'name' | 'email' | 'phone' | 'age' | 'gender' | 'country' | 'consent';
type Values = Record<Field, string>;

// Basic checks; the database re-checks the same rules.
const EMAIL_RE = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;
const PHONE_CHARS_RE = /^\+?[0-9\s().-]+$/;

function check(field: Field, v: Values): string {
  switch (field) {
    case 'name':
      return v.name.trim() ? '' : 'Enter your name.';
    case 'email': {
      const e = v.email.trim();
      if (!e) return 'Enter your email address.';
      return EMAIL_RE.test(e) ? '' : 'That doesn’t look like an email address (e.g. name@example.com).';
    }
    case 'phone': {
      const p = v.phone.trim();
      if (!p) return 'Enter your phone number.';
      if (!PHONE_CHARS_RE.test(p)) return 'Use digits only, with an optional + and spaces or dashes.';
      const digits = p.replace(/\D/g, '').length;
      return digits >= 7 && digits <= 15 ? '' : 'A phone number has 7 to 15 digits.';
    }
    case 'age':
      return v.age ? '' : 'Choose your age.';
    case 'gender':
      return v.gender ? '' : 'Choose an option.';
    case 'country':
      return v.country ? '' : 'Choose your country.';
    case 'consent':
      return v.consent ? '' : 'Please agree to the privacy notice to continue.';
  }
}
const FIELDS: Field[] = ['name', 'email', 'phone', 'age', 'gender', 'country', 'consent'];

function useCountries() {
  return useMemo(() => {
    let names: Intl.DisplayNames | null = null;
    try { names = new Intl.DisplayNames([navigator.language || 'en'], { type: 'region' }); } catch {}
    return COUNTRY_CODES.map((c) => ({ code: c, name: names?.of(c) ?? c })).sort((a, b) => a.name.localeCompare(b.name));
  }, []);
}

function localeCountry() {
  const region = (navigator.language || '').split('-')[1]?.toUpperCase();
  return region && COUNTRY_CODES.includes(region) ? region : '';
}

export function RegisterDialog({ userId, onDone }: { userId: string; onDone: (p: Player) => void }) {
  const countries = useCountries();
  const [values, setValues] = useState<Values>({
    name: '', email: '', phone: '', age: DEFAULT_AGE, gender: '', country: localeCountry(), consent: '',
  });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);
  const countryTouched = useRef(false);
  const form = useRef<HTMLFormElement>(null);

  // Pre-select the country from the visitor's IP (hosting platform header), unless they already picked one.
  useEffect(() => {
    let alive = true;
    fetch('/api/geo').then((r) => r.json()).then(({ country }: { country: string | null }) => {
      if (alive && country && COUNTRY_CODES.includes(country) && !countryTouched.current) {
        setValues((v) => ({ ...v, country }));
      }
    }).catch(() => {});
    return () => { alive = false; };
  }, []);

  const set = (field: Field, value: string) => {
    if (field === 'country') countryTouched.current = true;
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
    const { data, error } = await getSupabaseBrowser().from('players').insert({
      id: userId,
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      phone: values.phone.trim().replace(/\s+/g, ' '),
      age: Number(values.age),
      gender: values.gender,
      country: values.country,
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
        <label>Email
          <input {...fieldProps('email')} value={values.email} onChange={(e) => set('email', e.target.value)}
            type="email" inputMode="email" maxLength={254} autoComplete="email" placeholder="name@example.com" />
          {err('email')}
        </label>
        <label>Phone number
          <input {...fieldProps('phone')} value={values.phone} onChange={(e) => set('phone', e.target.value)}
            type="tel" inputMode="tel" maxLength={32} autoComplete="tel" placeholder="+63 912 345 6789" />
          {err('phone')}
        </label>
        <div className="row">
          <label>Age
            <select {...fieldProps('age')} value={values.age} onChange={(e) => set('age', e.target.value)}>
              {AGES.map((a) => <option key={a} value={a}>{a === 90 ? '90+' : a}</option>)}
            </select>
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
        <label>Country
          <select {...fieldProps('country')} value={values.country} onChange={(e) => set('country', e.target.value)} autoComplete="country">
            <option value="">Select…</option>
            {countries.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
          </select>
          {err('country')}
        </label>
        <label className="consent">
          <input type="checkbox" {...fieldProps('consent')} onBlur={undefined} checked={!!values.consent}
            onChange={(e) => set('consent', e.target.checked ? 'yes' : '')} />
          <span>
            <strong>Privacy. </strong>
            We store these details and how you play (time played, sessions, how far you get, and your ratings) to
            judge which game prototypes to develop. Only our team sees it. We don&apos;t sell or share it, and you can
            ask us to delete it at any time: {PRIVACY_CONTACT}.
            {err('consent') && <><br />{err('consent')}</>}
          </span>
        </label>
        <p className="error" role="alert">{formError}</p>
        <div className="actions"><button className="btn primary" type="submit" disabled={busy}>Start playing</button></div>
      </form>
    </Modal>
  );
}
