import type { Page, PageProps } from "../components/data";

export type RouteProps = { params: Promise<{ slug?: string[] }> };

export async function resolveRoute({ params }: RouteProps): Promise<PageProps> {
  const { slug = [] } = await params;
  const en = slug[0] === "en";
  return { lang: en ? "en" : "pt", page: (slug[en ? 1 : 0] || "") as Page };
}
