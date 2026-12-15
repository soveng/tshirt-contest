import { useState } from "react";

import { useActiveAccount, useIsJudge } from "../app/hooks";
import { loginWithExtension, logout } from "../nostr/client";
import { Author } from "./Author";
import { BUTTON } from "./ui";

/** Log in with a NIP-07 extension, or show who is logged in and whether they judge this contest. */
export function LoginButton() {
  const account = useActiveAccount();
  const isJudge = useIsJudge();
  const [error, setError] = useState<string | null>(null);

  async function connect() {
    setError(null);
    try {
      await loginWithExtension();
    } catch {
      setError("No Nostr extension found. Install one such as Alby or nos2x, then try again.");
    }
  }

  if (account) {
    return (
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <Author pubkey={account.pubkey} size={32} />
        <span className={`label ${isJudge ? "text-red" : "text-dim"}`}>{isJudge ? "Judge" : "Not a judge of this contest"}</span>
        <button type="button" onClick={logout} className="label cursor-pointer text-dim underline underline-offset-6 hover:text-bone">
          Log out
        </button>
      </div>
    );
  }
  return (
    <div className="mt-8">
      <button type="button" onClick={connect} className={BUTTON}>Log in to judge</button>
      {error && <p className="label mt-3 max-w-[42ch] text-red normal-case">{error}</p>}
    </div>
  );
}
