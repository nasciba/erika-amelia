import { getPortfolio, PortfolioContent } from "../lib/sanity";
import { siteMetadata } from "../lib/metadata";
import { PortfolioLink } from "../_components/styled/PortfolioStyles";

export const metadata = siteMetadata.portfolio;

export default async function PortfolioPage() {
  const portfolioData: PortfolioContent[] | null = await getPortfolio();
  const documentUrl = portfolioData?.[0]?.portfolioUrl ?? "#";

  return (
    <div>
      <PortfolioLink href={documentUrl} rel="noopener noreferrer" target="_blank">
        Portfólio - Baixar arquivo
      </PortfolioLink>
    </div>
  );
}
