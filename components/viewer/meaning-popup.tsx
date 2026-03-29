type MeaningPopupProps = {
  selectedWord: string;
};

export function MeaningPopup({ selectedWord }: MeaningPopupProps) {
  return (
    <div className="mt-4 rounded-lg border border-input bg-white p-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Mock Meaning</p>
      <p className="mt-2 text-sm">
        <span className="font-semibold">{selectedWord}</span>: Meaning goes here.
      </p>
    </div>
  );
}
