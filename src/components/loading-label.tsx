import { LoadingIndicator, ProgressCircle } from "@seed-design/react";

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
