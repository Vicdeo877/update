import { prisma } from "@/lib/prisma";
import { mapBanner, mapCategory, mapProduct, mapBlogList, mapOffer } from "@/lib/server/mappers";

export async function getHomeContent() {
  const [banners, categories, products, offers, blogs] = await Promise.all([
    prisma.banner.findMany({
      where: { placement: "hero", isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.category.findMany({
      orderBy: { id: "asc" },
    }),
    prisma.product.findMany({
      where: { isActive: true },
      orderBy: { id: "desc" },
      take: 8,
    }),
    prisma.offer.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.blogPost.findMany({
      where: { isPublished: true },
      orderBy: { publishedAt: "desc" },
      take: 3,
    }),
  ]);

  return {
    banners: banners.map(mapBanner),
    categories: categories.map(mapCategory),
    products: products.map(mapProduct),
    offers: offers.map(mapOffer),
    blogs: blogs.map(mapBlogList),
  };
}
