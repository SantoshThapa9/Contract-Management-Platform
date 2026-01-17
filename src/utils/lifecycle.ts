export type ContractStatus =
  | "created"
  | "approved"
  | "sent"
  | "signed"
  | "locked"
  | "revoked";

export const STATUS_ORDER: ContractStatus[] = [
  "created",
  "approved",
  "sent",
  "signed",
  "locked",
];

export const STATUS_LABELS: Record<ContractStatus, string> = {
  created: "Created",
  approved: "Approved",
  sent: "Sent",
  signed: "Signed",
  locked: "Locked",
  revoked: "Revoked",
};

export const STATUS_COLORS: Record<ContractStatus, string> = {
  created: "#3b82f6", 
  approved: "#10b981", 
  sent: "#f59e0b",
  signed: "#8b5cf6", 
  locked: "#6b7280",
  revoked: "#ef4444",
};

export function canTransitionTo(
  currentStatus: ContractStatus,
  targetStatus: ContractStatus
): boolean {
  // Revoked contracts cannot transition
  if (currentStatus === "revoked") {
    return false;
  }

  // Locked contracts cannot transition 
  if (currentStatus === "locked") {
    return false;
  }

  // Can always revoke 
  if (targetStatus === "revoked") {
    return true;
  }

 
  const currentIndex = STATUS_ORDER.indexOf(currentStatus);
  const targetIndex = STATUS_ORDER.indexOf(targetStatus);

  // Can only move forward one step at a time
  return targetIndex === currentIndex + 1;
}

export function getNextStatus(
  currentStatus: ContractStatus
): ContractStatus | null {
  if (currentStatus === "revoked" || currentStatus === "locked") {
    return null;
  }

  const currentIndex = STATUS_ORDER.indexOf(currentStatus);
  if (currentIndex === -1 || currentIndex === STATUS_ORDER.length - 1) {
    return null;
  }

  return STATUS_ORDER[currentIndex + 1];
}

export function getAvailableActions(
  currentStatus: ContractStatus
): ContractStatus[] {
  const actions: ContractStatus[] = [];


  if (currentStatus !== "revoked" && currentStatus !== "locked") {
    actions.push("revoked");
  }

  // Can move to next status
  const nextStatus = getNextStatus(currentStatus);
  if (nextStatus) {
    actions.push(nextStatus);
  }

  return actions;
}
