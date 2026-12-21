import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Linguagens, Obra, ObraImagem } from "./sanity";
import { getLinguagemById } from "./sanity";
import { siteUrl } from "./site";

const siteName = "Érika Amélia";

function createPageMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      type: "website",
      locale: "pt_BR",
      url: path,
      title,
      description,
      siteName,
    },
  };
}

export const siteMetadata = {
  root: {
    title: siteName,
    description:
      "Site oficial de Érika Amélia, artista visual. Conheça suas obras, biografia e portfólio.",
    metadataBase: siteUrl,
    keywords: [
      "Érika Amélia",
      "Erika Amelia",
      "artista visual",
      "arte",
      "obras",
      "guignard",
      "escola guignard",
      "uemg",
      "escultura",
      "feminismo e arte",
      "arte contemporânea",
      "arte brasileira",
      "artista brasileira",
    ],
    authors: [{ name: siteName }],
    creator: siteName,
    openGraph: {
      type: "website",
      locale: "pt_BR",
      title: siteName,
      description:
        "Site oficial de Érika Amélia, artista visual. Conheça suas obras, biografia e portfólio.",
      siteName,
    },
    robots: {
      index: true,
      follow: true,
    },
  } satisfies Metadata,
  home: createPageMetadata(
    "Érika Amélia | Artista Visual",
    "Portfólio oficial da artista visual Érika Amélia. Conheça suas obras, projetos e pesquisa em arte contemporânea brasileira.",
    "/",
  ),
  bio: createPageMetadata(
    "Biografia | Érika Amélia",
    "Conheça a trajetória, formação e pesquisa artística de Érika Amélia, artista visual brasileira.",
    "/bio",
  ),
  obras: createPageMetadata(
    "Obras | Érika Amélia",
    "Explore obras de Érika Amélia organizadas por linguagem artística, com imagens e detalhes de cada trabalho.",
    "/obras",
  ),
  portfolio: createPageMetadata(
    "Portfólio | Érika Amélia",
    "Acesse o portfólio completo de Érika Amélia, artista visual brasileira.",
    "/portfolio",
  ),
  contato: createPageMetadata(
    "Contato | Érika Amélia",
    "Entre em contato com Érika Amélia para projetos, exposições e outras oportunidades.",
    "/contato",
  ),
};

export function createLanguageMetadata(
  linguagem: Linguagens,
  path: string,
): Metadata {
  const name = linguagem.nome ?? "Obras";
  return createPageMetadata(
    `${name} | ${siteName}`,
    `Conheça as obras de ${name} de ${siteName}, artista visual brasileira.`,
    path,
  );
}

interface LanguagePageProps {
  params: Promise<{ linguagemId: string }>;
}

export async function generateLanguageMetadata({
  params,
}: LanguagePageProps): Promise<Metadata> {
  const { linguagemId } = await params;
  const linguagem = await getLinguagemById(decodeURIComponent(linguagemId));
  if (!linguagem) notFound();

  return createLanguageMetadata(
    linguagem,
    `/obras/${encodeURIComponent(linguagemId)}`,
  );
}

export function createArtworkMetadata(
  linguagem: Linguagens,
  obra: Obra,
  index: number,
  path: string,
): Metadata {
  const languageName = linguagem.nome ?? "Obras";
  const artworkName = obra.nome ?? `Obra ${index + 1}`;
  return createPageMetadata(
    `${artworkName} | ${languageName} | ${siteName}`,
    obra.descricao?.trim().slice(0, 160) ||
      `Conheça ${artworkName} de ${languageName}, por ${siteName}.`,
    path,
  );
}

export function createArtworkImageMetadata(
  linguagem: Linguagens,
  obra: Obra,
  image: ObraImagem,
  path: string,
): Metadata {
  const title = image.titulo || obra.nome || linguagem.nome || "Obra";
  const description =
    [image.tecnica, image.dimensoes, image.ano]
      .filter(Boolean)
      .join(" · ") || `${title} de ${siteName}, artista visual brasileira.`;

  return createPageMetadata(
    `${title} | ${siteName}`,
    description,
    path,
  );
}
