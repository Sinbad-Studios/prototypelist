'use client';
import { RegisterDialog } from './RegisterDialog';
import { switchPlayer, usePlayer } from './usePlayer';

/** Shows who is playing, and asks new visitors to register on arrival. */
export function PlayerBar() {
  const { state, registered } = usePlayer();
  return (
    <>
      <p className="player">
        {state.status === 'ready' && (
          <>Playing as {state.player.name} · <button className="linkbtn" type="button" onClick={switchPlayer}>Switch player</button></>
        )}
        {state.status === 'error' && (
          <span className="error" role="alert">Can&apos;t start the playtest right now: {state.message}</span>
        )}
      </p>
      {state.status === 'unregistered' && <RegisterDialog userId={state.userId} onDone={registered} />}
    </>
  );
}
