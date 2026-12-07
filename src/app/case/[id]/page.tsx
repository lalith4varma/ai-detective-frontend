import GameScreen from "@/components/GameScreen";

// The game page, e.g. /case/3f2c…
// In Next.js 16, `params` is a Promise, so it must be awaited.
// The page itself stays a Server Component; all the interactive parts
// live in GameScreen (a Client Component).
export default async function CasePage({ params }: PageProps<"/case/[id]">) {
  const { id } = await params;

  return <GameScreen investigationId={id} />;
}
