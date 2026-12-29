export default function RootLoading() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center px-4">
      <div
        className="size-6 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-foreground"
        role="status"
        aria-label="Loading"
      />
    </div>
  );
}
