import Image from "next/image";
import { notFound } from "next/navigation";
import { getLinguagemById, urlFor } from "../../lib/sanity";
import { VideoDisplay } from "../../_components/VideoDisplay";
import {
  ObrasGrid,
  ObraCardLink,
  ObraCardImageWrap,
  ObraCardTitle,
  ObraBreadcrumb,
  ObraBreadcrumbLink,
  ObraBreadcrumbSep,
} from "../../_components/styled/ObraStyles";

export { generateLanguageMetadata as generateMetadata } from "../../lib/metadata";

interface PageProps {
  params: Promise<{ linguagemId: string }>;
}

export default async function LinguagemPage({ params }: PageProps) {
  const { linguagemId } = await params;
  const linguagem = await getLinguagemById(decodeURIComponent(linguagemId));
  if (!linguagem) notFound();

  const obras = linguagem.obras ?? [];
  const videoItems = linguagem.videoObras?.length
    ? linguagem.videoObras
    : linguagem.video
      ? [linguagem.video]
      : [];
  const hasVideo =
    (linguagem.mediaType === "videoObras" || linguagem.mediaType === "video") &&
    videoItems.length > 0;

  return (
    <div>
      <ObraBreadcrumb aria-label="Navegação">
        <ObraBreadcrumbLink href="/obras">Obras</ObraBreadcrumbLink>
        <ObraBreadcrumbSep aria-hidden>/</ObraBreadcrumbSep>
        <span>{linguagem.nome ?? "Linguagem"}</span>
      </ObraBreadcrumb>

      {hasVideo && (
        <>
          {videoItems.map((video, index) => (
            <VideoDisplay
              key={index}
              video={video}
              title={
                typeof video === "object" && video !== null && "titulo" in video
                  ? video.titulo ?? linguagem.nome ?? "Vídeo"
                  : linguagem.nome ?? "Vídeo"
              }
            />
          ))}
        </>
      )}

      {!hasVideo && obras.length === 0 ? (
        <p>Nenhuma obra nesta linguagem.</p>
      ) : (
        !hasVideo && (
          <ObrasGrid as="div">
            {obras.map((obra, obraIndex) => {
              const coverUrl =
                obra.fotoDeCapa?.asset &&
                urlFor(obra.fotoDeCapa).width(800).height(600).quality(90).url();
              const href = `/obras/${encodeURIComponent(linguagemId)}/${obraIndex}`;
              return (
                <ObraCardLink key={obraIndex} href={href}>
                  <ObraCardImageWrap>
                    {coverUrl ? (
                      <Image
                        src={coverUrl}
                        alt={obra.nome ?? "Obra"}
                        fill
                        sizes="(max-width: 640px) 50vw, 200px"
                        style={{ objectFit: "cover" }}
                      />
                    ) : null}
                  </ObraCardImageWrap>
                  <ObraCardTitle>{obra.nome ?? "Sem nome"}</ObraCardTitle>
                </ObraCardLink>
              );
            })}
          </ObrasGrid>
        )
      )}
    </div>
  );
}
