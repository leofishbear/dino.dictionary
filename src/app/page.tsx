import { HomeCatalog } from "@/components/HomeCatalog";
import { species } from "@/lib/catalog";
import { hasPlate } from "@/lib/plateFiles";

export default function HomePage() {
  const platedIds = species.filter((item) => hasPlate(item.id)).map((item) => item.id);
  return <HomeCatalog platedIds={platedIds} />;
}
