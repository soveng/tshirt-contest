import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useActiveAccount, useContest } from "../app/hooks";
import { loginWithExtension } from "../nostr/client";
import { NAV_LINK } from "./HeaderLinks";

export function JudgeLoginLink() {
  const account = useActiveAccount();
  const navigate = useNavigate();
  const judges = `/${useContest().contest.id}/judges`;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick() {
    if (account) {
      navigate(judges);
      return;
    }

    setBusy(true);
    setError(null);
    try {
      await loginWithExtension();
      navigate(judges);
    } catch {
      setError("No Nostr extension found");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-end gap-0.5">
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        className={`${NAV_LINK} cursor-pointer disabled:cursor-wait disabled:opacity-60`}
      >
        {busy ? "…" : <><span className="sm:hidden">Judge</span><span className="hidden sm:inline">Login to judge</span></>}
      </button>
      {error && <span className="font-mono text-[11px] text-flame-soft">{error}</span>}
    </div>
  );
}
