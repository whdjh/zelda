import { LoadingIndicator, ProgressCircle } from "@seed-design/react";

// LoadingIndicator는 SEED PendingButtonProvider(ActionButton 등) 내부에서만 호출해야 한다.
export function renderLoadingLabel(loading: boolean, label: string) {
  if (!loading) return label;
  return (
    <LoadingIndicator
      indicator={
        <ProgressCircle.Root size="inherit" tone="inherit" aria-hidden="true">
          <ProgressCircle.Track />
          <ProgressCircle.Range />
        </ProgressCircle.Root>
      }
    >
      {label}
    </LoadingIndicator>
  );
}
