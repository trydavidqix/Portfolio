import type { Page, PageProps } from "../components/data";

export type RouteProps = { params: Promise<{ slug?: string[] }> };

export async function resolveRoute({ params }: RouteProps): Promise<PageProps> {
  const { slug = [] } = await params;
  const pt = slug[0] === "pt";
  return { lang: pt ? "pt" : "en", page: (slug[pt ? 1 : 0] || "") as Page };
}
