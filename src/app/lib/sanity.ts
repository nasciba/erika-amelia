import { createClient } from "next-sanity";
import imageUrlBuilder from "@sanity/image-url";

const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID ?? "";
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET ?? "production";

export const client = createClient({
  projectId,
  dataset,
  apiVersion: "2024-01-01",
  useCdn: true,
});

const liveClient = createClient({
  projectId,
  dataset,
  apiVersion: "2024-01-01",
  useCdn: false,
});

const builder = imageUrlBuilder(client);

export function urlFor(source: Parameters<typeof builder.image>[0]) {
  return builder.image(source);
}

export interface BioContent {
  description?: string | null;
  image?: {
    _type: "image";
    asset?: { _ref: string };
  } | null;
}

export interface PortfolioContent {
  portfolioUrl?: string | null;
}

export async function getBio(): Promise<BioContent | null> {
  if (!projectId) return null;
  const data = await client.fetch<BioContent | null>(
    `*[_type == "bio"][0]{ description, image }`
  );
  return data;
}

export interface ContactContent {
  email?: string | null;
  instagram?: string | null;
  other?: string | null;
}

export interface SanityImage {
  _type: "image";
  asset?: { _ref: string };
}

export type MediaType = "image" | "video";

export interface ObraImagem {
  titulo?: string | null;
  mediaType?: MediaType | null;
  imagem?: SanityImage | null;
  videoUrl?: string | null;
  tecnica?: string | null;
  ano?: number | null;
  dimensoes?: string | null;
}

export function getMediaUrl(item: Pick<ObraImagem, "mediaType" | "imagem" | "videoUrl">) {
  if (item.mediaType === "video") {
    return item.videoUrl?.trim() || null;
  }

  if (item.imagem?.asset) {
    return urlFor(item.imagem).width(2400).quality(95).url();
  }

  return item.videoUrl?.trim() || null;
}

export function getVideoEmbedUrl(videoUrl?: string | null) {
  const value = videoUrl?.trim();
  console.log("video url", value);

  if (!value) return null;

  try {
    const parsed = new URL(value);
    const hostname = parsed.hostname.toLowerCase();
    const pathParts = parsed.pathname.split("/").filter(Boolean);

    if (hostname.includes("youtube.com") || hostname.includes("youtu.be")) {
      const videoIdFromQuery = parsed.searchParams.get("v");
      if (videoIdFromQuery) {
        return `https://www.youtube.com/embed/${videoIdFromQuery}`;
      }

      const candidatePath = pathParts[pathParts.length - 1];
      const youtubeId =
        (pathParts[0] === "embed" || pathParts[0] === "shorts" || pathParts[0] === "live")
          ? candidatePath
          : hostname.includes("youtu.be")
            ? candidatePath
            : null;

      if (youtubeId) {
        return `https://www.youtube.com/embed/${youtubeId}`;
      }
    }

    if (hostname.includes("vimeo.com")) {
      const videoId = pathParts[0];
      if (videoId) {
        return `https://player.vimeo.com/video/${videoId}`;
      }
    }
  } catch {
    const fallbackMatch = value.match(
      /(?:youtube\.com\/(?:embed\/|shorts\/|live\/|watch\?v=)|youtu\.be\/)([A-Za-z0-9_-]{11})/i,
    );

    if (fallbackMatch?.[1]) {
      return `https://www.youtube.com/embed/${fallbackMatch[1]}`;
    }

    const vimeoMatch = value.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
    if (vimeoMatch?.[1]) {
      return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
    }

    return value;
  }

  return value;
}

export interface Obra {
  nome?: string | null;
  descricao?: string | null;
  fotoDeCapa?: SanityImage | null;
  imagens?: ObraImagem[] | null;
}

export interface SanityVideo {
  _type?: "video";
  titulo?: string | null;
  fotoDeCapa?: SanityImage | null;
  asset?: { _ref?: string; url?: string | null } | null;
  url?: string | null;
}

export function normalizeVideoUrl(video?: string | SanityVideo | null): string | null {
  if (!video) return null;

  if (typeof video === "string") {
    return video.trim() || null;
  }

  if (typeof video.url === "string" && video.url.trim()) {
    return video.url.trim();
  }

  const assetUrl = video.asset && typeof video.asset === "object" && "url" in video.asset
    ? video.asset.url
    : null;

  if (typeof assetUrl === "string" && assetUrl.trim()) {
    return assetUrl.trim();
  }

  return null;
}

export interface Linguagens {
  _id: string;
  nome?: string | null;
  mediaType?: "obras" | "videoObras" | "video" | null;
  fotoDeCapa?: SanityImage | null;
  video?: string | SanityVideo | null;
  videoObras?: SanityVideo[] | null;
  obras?: Obra[] | null;
}

const linguagensProjection = `{
  _id,
  nome,
  mediaType,
  "fotoDeCapa": fotoDeCapa,
  "video": coalesce(video.asset->url, video),
  "videoObras": videoObras[]{
    titulo,
    "fotoDeCapa": fotoDeCapa,
    "url": coalesce(url, asset->url)
  },
  obras[]{
    nome,
    descricao,
    "fotoDeCapa": fotoDeCapa,
    imagens[]{
      titulo,
      mediaType,
      "imagem": imagem,
      videoUrl,
      tecnica,
      ano,
      dimensoes
    }
  }
}`;

export async function getLinguagens(): Promise<Linguagens[]> {
  if (!projectId) return [];
  const data = await client.fetch<Linguagens[]>(
    `*[_type == "linguagens"]${linguagensProjection}`
  );
  return data ?? [];
}

export async function getLinguagemById(
  linguagemId: string
): Promise<Linguagens | null> {
  if (!projectId) return null;
  const data = await client.fetch<Linguagens | null>(
    `*[_type == "linguagens" && _id == $linguagemId][0]${linguagensProjection}`,
    { linguagemId }
  );
  return data;
}

export async function getPortfolio(): Promise<PortfolioContent[] | null> {
  if (!projectId) return null;
  const data = await client.fetch<PortfolioContent[] | null>(
    `*[_type == "portfolio"]{ "portfolioUrl": portfolio.asset->url }`
  );
  return data;
}

export async function getBackgroundImageUrl(): Promise<string | null> {
  if (!projectId) return null;
  const data = await liveClient.fetch<{
    backgroundImage?: string | null;
    updatedAt?: string | null;
  } | null>(
    `*[_type == "backgroundImage" && !(_id in path("drafts.**"))] | order(_updatedAt desc)[0]{ "backgroundImage": image.asset->url, "updatedAt": _updatedAt }`,
    {},
    { cache: "no-store" }
  );
  if (!data?.backgroundImage) return null;
  if (!data.updatedAt) return data.backgroundImage;
  return `${data.backgroundImage}?v=${encodeURIComponent(data.updatedAt)}`;
}
