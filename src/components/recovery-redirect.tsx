"use client";

import { useEffect } from "react";
import { getSupabase } from "@/lib/supabase";
import { resetUrlPreservingCallback, shouldLeaveForReset, isResetPath } from "@/lib/recovery";

function leaveForReset() {
  window.location.replace(resetUrlPreservingCallback(window.location.href));
}

function watchRecovery() {
  const flag = "__camiRecoveryWatch";
  const browser = window as Window & { [flag]?: boolean };
  if (browser[flag]) return;
  browser[flag] = true;
  try {
    getSupabase().auth.onAuthStateChange((event) => {
      if (event !== "PASSWORD_RECOVERY") return;
      if (isResetPath(window.location.pathname)) return;
      window.location.replace(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/reset/`);
    });
  } catch {
    browser[flag] = false;
  }
}

if (typeof window !== "undefined") {
  if (shouldLeaveForReset(window.location.href, window.location.pathname)) leaveForReset();
  else watchRecovery();
}

export function RecoveryRedirect() {
  useEffect(() => {
    if (shouldLeaveForReset(window.location.href, window.location.pathname)) leaveForReset();
    else watchRecovery();
  }, []);
  return null;
}
