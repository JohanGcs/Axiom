import Link from "next/link";
import { getMessages } from "../i18n/messages";

export default async function NotFound() {
  const { messages } = await getMessages();
  return (
    <>
      <h1>{messages.notFound}</h1>
      <Link className="inline-flex min-h-11 items-center underline" href="/today">
        {messages.back}
      </Link>
    </>
  );
}
