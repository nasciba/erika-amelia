import type { MetadataRoute } from "next";
import { siteUrl } from "./lib/site";
import { getLinguagens } from "./lib/sanity";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes = ["/", "/bio", "/obras", "/portfolio", "/contato"];
  const entries: MetadataRoute.Sitemap = routes.map((route) => ({
    url: new URL(route, siteUrl).toString(),
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : 0.7,
  }));
  const linguagens = await getLinguagens();

  for (const linguagem of linguagens) {
    const linguagemPath = `/obras/${encodeURIComponent(linguagem._id)}`;
    entries.push({
      url: new URL(linguagemPath, siteUrl).toString(),
      changeFrequency: "monthly",
      priority: 0.6,
    });

    for (const [obraIndex, obra] of (linguagem.obras ?? []).entries()) {
      const obraPath = `${linguagemPath}/${obraIndex}`;
      entries.push({
        url: new URL(obraPath, siteUrl).toString(),
        changeFrequency: "monthly",
        priority: 0.5,
      });

      for (const [imageIndex, image] of (obra.imagens ?? []).entries()) {
        if (!image.imagem?.asset && !image.videoUrl?.trim()) continue;

        entries.push({
          url: new URL(`${obraPath}/${imageIndex}`, siteUrl).toString(),
          changeFrequency: "monthly",
          priority: 0.4,
        });
      }
    }
  }

  return entries;
}
