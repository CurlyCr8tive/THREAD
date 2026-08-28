import Card from "../components/Card";

interface PlaceholderProps {
  title: string;
  description: string;
}

export default function Placeholder({ title, description }: PlaceholderProps) {
  return (
    <div className="mx-auto max-w-3xl px-10 py-14">
      <h1 className="font-serif-display text-3xl text-plum-900">{title}</h1>
      <Card className="mt-8">
        <p className="text-[15px] leading-relaxed text-charcoal-soft">
          {description}
        </p>
        <p className="mt-4 text-sm text-plum-500">
          This part of Thread is still being woven — more soon.
        </p>
      </Card>
    </div>
  );
}
