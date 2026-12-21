import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  getLinguagemById,
  getVideoEmbedUrl,
  normalizeVideoUrl,
  urlFor,
  type Obra,
  type ObraImagem,
} from "../../../lib/sanity";
import { createArtworkMetadata } from "../../../lib/metadata";
import {
  ObraDetailWrap,
  ObraBreadcrumb,
  ObraBreadcrumbLink,
  ObraBreadcrumbSep,
  ObrasGrid,
  ObraCardLink,
  ObraCardImageWrap,
  VideoIframe,
  VideoWrap,
} from "../../../_components/styled/ObraStyles";

interface PageProps {
  params: Promise<{ linguagemId: string; obraIndex: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { linguagemId, obraIndex } = await params;
  const linguagem = await getLinguagemById(decodeURIComponent(linguagemId));
  const index = Number.parseInt(obraIndex, 10);
  const obra = linguagem?.obras?.[index];

  if (
    !linguagem ||
    !obra ||
    Number.isNaN(index) ||
    index < 0 ||
    index >= (linguagem.obras?.length ?? 0)
  ) {
    notFound();
  }

  return createArtworkMetadata(
    linguagem,
    obra,
    index,
    `/obras/${encodeURIComponent(linguagemId)}/${index}`,
  );
}

export default async function ObraDetailPage({ params }: PageProps) {
  const { linguagemId, obraIndex } = await params;
  const linguagem = await getLinguagemById(decodeURIComponent(linguagemId));
  if (!linguagem || !linguagem.obras?.length) notFound();

  const index = parseInt(obraIndex, 10);
  if (Number.isNaN(index) || index < 0 || index >= linguagem.obras.length) {
    notFound();
  }

  const obra: Obra = linguagem.obras[index];
  const imagens = obra.imagens ?? [];
  const languageVideoUrl = normalizeVideoUrl(linguagem.video ?? null);
  const hasVideo = linguagem.mediaType === "video" && Boolean(languageVideoUrl);
  const videoEmbedUrl = getVideoEmbedUrl(languageVideoUrl);

  return (
    <ObraDetailWrap>
      <ObraBreadcrumb aria-label="Navegação">
        <ObraBreadcrumbLink href="/obras">Obras</ObraBreadcrumbLink>
        <ObraBreadcrumbSep aria-hidden>/</ObraBreadcrumbSep>

        <ObraBreadcrumbLink href={`/obras/${linguagemId}`}>
          {linguagem.nome ?? "Linguagens"}
        </ObraBreadcrumbLink>
        <ObraBreadcrumbSep aria-hidden>/</ObraBreadcrumbSep>
        <span>{obra.nome ?? "Obra"}</span>
      </ObraBreadcrumb>

      {hasVideo && (
        <VideoWrap>
          {videoEmbedUrl && /youtube|vimeo/i.test(languageVideoUrl ?? "") ? (
            <VideoIframe
              src={videoEmbedUrl}
              title={linguagem.nome ?? "Vídeo da linguagem"}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          ) : (
            <video
              src={languageVideoUrl ?? undefined}
              controls
              playsInline
              preload="metadata"
              style={{
                width: "100%",
                maxWidth: "100%",
                display: "block",
                border: 0,
                background: "var(--background)",
              }}
            />
          )}
        </VideoWrap>
      )}

      {imagens.length > 0 && (
        <>
          <ObrasGrid as="div">
            {imagens.map((img: ObraImagem, imageIndex: number) => {
              const imgUrl =
                img.imagem?.asset &&
                urlFor(img.imagem).width(800).height(600).quality(90).url();
              const href = `/obras/${encodeURIComponent(linguagemId)}/${obraIndex}/${imageIndex}`;
              return (
                <ObraCardLink
                  key={imageIndex}
                  href={href}
                  aria-label={img.titulo ?? "Ver imagem"}
                >
                  <ObraCardImageWrap>
                    {imgUrl ? (
                      <Image
                        src={imgUrl}
                        alt={img.titulo ?? "Imagem"}
                        fill
                        sizes="(max-width: 640px) 50vw, 200px"
                        style={{ objectFit: "cover" }}
                      />
                    ) : null}
                  </ObraCardImageWrap>
                </ObraCardLink>
              );
            })}
          </ObrasGrid>
        </>
      )}
    </ObraDetailWrap>
  );
}
