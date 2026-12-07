'use client';
import { useActionState, useState, useTransition } from 'react';
import { addAdmin, removeAdmin, type FormState } from './actions';

export type AdminRow = { id: string; email: string; created_at: string; last_sign_in_at: string | null; me: boolean };

const fmt = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' });
const day = (s: string | null) => (s ? fmt.format(new Date(s)) : 'Never');

export function UsersPanel({ admins }: { admins: AdminRow[] }) {
  const [state, add, adding] = useActionState<FormState, FormData>(addAdmin, {});
  const [rowMsg, setRowMsg] = useState<FormState>({});
  const [removing, startRemove] = useTransition();

  const remove = (a: AdminRow) => {
    if (!confirm(`Remove admin access for ${a.email}? Their account stays; they just lose the dashboard.`)) return;
    startRemove(async () => setRowMsg(await removeAdmin(a.id)));
  };

  return (
    <>
      <section className="panel">
        <h2>Add an admin</h2>
        <p className="sub">
          Works for new and existing accounts. Leave the password blank and they can set their own with
          “Forgot password?” on the sign-in page, which needs Supabase email to reach them.
        </p>
        <form action={add} className="form adduser" key={state.ok}>
          <label>Email<input name="email" type="email" required autoComplete="off" /></label>
          <label>Temporary password <span className="opt">(optional)</span>
            <input name="password" type="text" minLength={8} autoComplete="new-password" spellCheck={false} />
          </label>
          <button className="btn primary" type="submit" disabled={adding}>{adding ? 'Adding…' : 'Add admin'}</button>
        </form>
        <p className={state.error ? 'error' : 'okmsg'} role="status">{state.error ?? state.ok}</p>
      </section>

      <section className="panel">
        <h2>Current admins</h2>
        <p className="sub">Removing someone takes effect when their session refreshes, within about an hour.</p>
        <div className="scroll">
          <table>
            <thead><tr><th>Email</th><th>Added</th><th>Last sign-in</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {admins.map((a) => (
                <tr key={a.id}>
                  <td>{a.email}{a.me && <span className="flag me">you</span>}</td>
                  <td>{day(a.created_at)}</td>
                  <td>{day(a.last_sign_in_at)}</td>
                  <td>{!a.me && <button className="btn" type="button" disabled={removing} onClick={() => remove(a)}>Remove</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className={rowMsg.error ? 'error' : 'okmsg'} role="status">{rowMsg.error ?? rowMsg.ok}</p>
      </section>
    </>
  );
}
