import { useStoredState } from "./store";

export type MembershipPlan = "free" | "member" | "friend";
export type BillingInterval = "monthly" | "annual";
export type AccountRole = "reader" | "writer";

export interface MembershipState {
  plan: MembershipPlan;
  interval: BillingInterval;
  startedAt: string | null;
  renewsAt: string | null;
}

export interface AccountProfile {
  role: AccountRole;
  displayName: string;
  bio: string;
}

const DEFAULT_MEMBERSHIP: MembershipState = {
  plan: "free",
  interval: "monthly",
  startedAt: null,
  renewsAt: null,
};

const DEFAULT_PROFILE: AccountProfile = {
  role: "reader",
  displayName: "",
  bio: "",
};

function renewalDate(interval: BillingInterval) {
  const date = new Date();
  if (interval === "annual") date.setFullYear(date.getFullYear() + 1);
  else date.setMonth(date.getMonth() + 1);
  return date.toISOString();
}

export function useMembership() {
  const [membership, setMembership] = useStoredState<MembershipState>(
    "medium.membership",
    DEFAULT_MEMBERSHIP
  );

  const subscribe = (plan: MembershipPlan, interval: BillingInterval) => {
    setMembership({
      plan,
      interval,
      startedAt: new Date().toISOString(),
      renewsAt: renewalDate(interval),
    });
  };

  const cancel = () => {
    setMembership({ ...DEFAULT_MEMBERSHIP });
  };

  return { membership, subscribe, cancel };
}

export function useAccountProfile() {
  const [profile, setProfile] = useStoredState<AccountProfile>(
    "medium.profile",
    DEFAULT_PROFILE
  );

  const saveProfile = (next: Partial<AccountProfile>) => {
    setProfile((previous) => ({ ...previous, ...next }));
  };

  return { profile, saveProfile };
}

export const MEMBERSHIP_PRICES = {
  member: { monthly: 5, annual: 50 },
  friend: { monthly: 15, annual: 150 },
} as const;
