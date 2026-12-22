import { getMessages } from "../../i18n/messages";

export default async function Today() {
  const { messages } = await getMessages();
  return (
    <>
      <h1>{messages.today}</h1>
      <p className="text-[var(--muted)]">{messages.status}</p>
    </>
  );
}
