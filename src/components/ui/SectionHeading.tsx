export default function SectionHeading({ title, lead }: { title: string; lead?: string }) {
  return (
    <header className="max-w-2xl">
      <h2 className="text-3xl font-semibold sm:text-4xl">{title}</h2>
      {lead && <p className="mt-3 text-steel-400">{lead}</p>}
    </header>
  );
}
