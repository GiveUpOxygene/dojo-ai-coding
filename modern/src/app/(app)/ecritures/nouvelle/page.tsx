import { listActiveAccounts, listActiveJournals } from "@/lib/entries";
import EntryForm from "./EntryForm";

/** Date du jour au format `<input type="date">`, comme `date('Y-m-d')` du legacy. */
function todayIso(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function Page() {
  return (
    <div>
      <h1 className="text-2xl font-bold">Nouvelle Écriture</h1>
      <EntryForm journals={listActiveJournals()} accounts={listActiveAccounts()} today={todayIso()} />
    </div>
  );
}
