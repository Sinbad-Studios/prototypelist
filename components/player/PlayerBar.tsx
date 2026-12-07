'use client';
import { AuthDialog } from './AuthDialog';
import { RegisterDialog } from './RegisterDialog';
import { signOut, usePlayer, type PlayerState } from './usePlayer';

/** Shows who is playing, and asks visitors to sign in and register on arrival. */
export function PlayerBar() {
  const { state, registered } = usePlayer();
  return (
    <>
      <p className="player">
        {state.status === 'ready' && (
          <>Playing as {state.player.name} · <button className="linkbtn" type="button" onClick={signOut}>Sign out</button></>
        )}
        {state.status === 'error' && (
          <span className="error" role="alert">Can&apos;t start the playtest right now: {state.message}</span>
        )}
      </p>
      <PlayerGate state={state} onRegistered={registered} />
    </>
  );
}

/** The sign-in or profile dialog the current state needs, if any. */
export function PlayerGate({ state, onRegistered }: {
  state: PlayerState; onRegistered: Parameters<typeof RegisterDialog>[0]['onDone'];
}) {
  switch (state.status) {
    case 'signedOut': return <AuthDialog />;
    case 'unregistered':
      return <RegisterDialog key={state.userId} userId={state.userId} email={state.email} defaultName={state.name} onDone={onRegistered} />;
    default: return null;
  }
}
