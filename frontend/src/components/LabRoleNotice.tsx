/**
 * Notice telling visitors that a lab screen depends on lab-role accounts.
 */
export function LabRoleNotice({ children }: { children: string }) {
  return (
    <p
      className="rounded-lg border border-amber-900/60 bg-amber-950/30 px-3 py-2 text-sm text-amber-100"
      data-testid="lab-role-notice"
    >
      {children}
    </p>
  );
}
