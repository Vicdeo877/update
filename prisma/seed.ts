import { config as loadEnv } from "dotenv";
import { resolve } from "node:path";
import { existsSync } from "node:fs";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

/* Load .env / .env.local from project root before Prisma reads DATABASE_URL */
const root = process.cwd();
loadEnv({ path: resolve(root, ".env") });
loadEnv({ path: resolve(root, ".env.local"), override: true });

if (!process.env.DATABASE_URL) {
  console.error(
    "DATABASE_URL is missing. Create a .env file in the project root (copy .env.example) with:\n" +
      '  DATABASE_URL="file:./dev.db"\n' +
      "Then run: npx prisma db push && npm run db:seed"
  );
  process.exit(1);
}

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Admin123!", 10);

  await prisma.user.upsert({
    where: { email: "admin@blissfruits.com" },
    update: {},
    create: {
      username: "admin",
      email: "admin@blissfruits.com",
      passwordHash,
      fullName: "Store Admin",
      role: "admin",
    },
  });

  const catFruits = await prisma.category.upsert({
    where: { slug: "fresh-fruits" },
    update: {},
    create: {
      name: "Fresh Fruits",
      slug: "fresh-fruits",
      description: "Handpicked seasonal fruits directly from our partner farms.",
      image: "/images/ai/banner_summer_fruits_1775574509704.png",
    },
  });

  const catDryFruits = await prisma.category.upsert({
    where: { slug: "dry-fruits" },
    update: {},
    create: {
      name: "Dry Fruits",
      slug: "dry-fruits",
      description: "Premium quality nuts, berries, and assorted dried treats.",
      image: "/images/ai/banner_premium_dry_fruits_1775574547682.png",
    },
  });

  await prisma.category.upsert({
    where: { slug: "berries" },
    update: {},
    create: {
      name: "Berries",
      slug: "berries",
      description: "Antioxidant-rich berries and exotic small fruits.",
    },
  });

  const products = [
    {
      name: "Alphonso Mango",
      slug: "alphonso-mango",
      price: 349,
      comparePrice: 399,
      unit: "kg",
      stockQuantity: 50,
      imageMain: "/images/ai/blog_farm_picking_1775574624868.png",
      description: "Premium Ratnagiri Alphonso — sweet, aromatic, and naturally ripened.",
      shortDescription: "King of mangoes",
      sku: "BF-MGO-001",
      categoryId: catFruits.id,
      isFeatured: true,
    },
    {
      name: "Premium Almonds",
      slug: "premium-almonds",
      price: 899,
      unit: "kg",
      stockQuantity: 100,
      imageMain: "/images/ai/blog_dry_fruits_rustic_1775574606434.png",
      description: "California almonds, crunchy and rich in protein.",
      sku: "BF-DRY-001",
      categoryId: catDryFruits.id,
      isFeatured: true,
    },
    {
      name: "Shimla Apple",
      slug: "shimla-apple",
      price: 189,
      unit: "kg",
      stockQuantity: 80,
      imageMain: "/images/ai/blog_fruit_bowl_1775574586356.png",
      description: "Crisp red apples from the hills.",
      sku: "BF-APL-001",
      categoryId: catFruits.id,
    },
    {
      name: "Fresh Blueberries",
      slug: "fresh-blueberries",
      price: 499,
      unit: "box",
      stockQuantity: 30,
      description: "Antioxidant-rich fresh blueberries.",
      sku: "BF-BER-001",
      categoryId: catFruits.id,
    },
    {
      name: "Kashmiri Walnuts",
      slug: "kashmiri-walnuts",
      price: 1200,
      unit: "kg",
      stockQuantity: 60,
      description: "Premium large Kashmiri walnuts in shell.",
      sku: "BF-DRY-002",
      categoryId: catDryFruits.id,
    },
    {
      name: "Seedless Grapes",
      slug: "seedless-grapes",
      price: 120,
      unit: "kg",
      stockQuantity: 150,
      description: "Sweet and crunchy green seedless grapes.",
      sku: "BF-GRP-001",
      categoryId: catFruits.id,
    },
    {
      name: "Organic Cashews",
      slug: "organic-cashews",
      price: 950,
      unit: "kg",
      stockQuantity: 80,
      description: "Creamy, large whole cashew nuts.",
      sku: "BF-DRY-003",
      categoryId: catDryFruits.id,
    },
    {
      name: "Nagpur Oranges",
      slug: "nagpur-oranges",
      price: 89,
      unit: "kg",
      stockQuantity: 200,
      description: "Juicy and tangy sweet oranges from Nagpur.",
      sku: "BF-ORG-001",
      categoryId: catFruits.id,
    },
  ];

  for (const p of products) {
    await prisma.product.upsert({
      where: { slug: p.slug },
      update: {},
      create: p,
    });
  }

  await prisma.banner.deleteMany();
  await prisma.banner.createMany({
    data: [
      {
        placement: "hero",
        title: "Fresh Fruits,\nDirect from Farm",
        subtitle: "Handpicked seasonal fruits delivered fresh to your door.",
        linkUrl: "/shop?category=fresh-fruits",
        imagePath: "/images/ai/banner_summer_fruits_1775574509704.png",
        sortOrder: 0,
      },
      {
        placement: "hero",
        title: "Exotic Harvest\nPremium Selection",
        subtitle: "Discover the taste of the tropics with our exotic fruit range.",
        linkUrl: "/shop?category=fresh-fruits",
        imagePath: "/images/ai/banner_exotic_harvest_1775574529778.png",
        sortOrder: 1,
      },
      {
        placement: "hero",
        title: "Premium Dry Fruits\n& Gourmet Nuts",
        subtitle: "Nutrient-dense, high-quality dry fruits for a healthy lifestyle.",
        linkUrl: "/shop?category=dry-fruits",
        imagePath: "/images/ai/banner_premium_dry_fruits_1775574547682.png",
        sortOrder: 2,
      },
      {
        placement: "hero",
        title: "The Perfect\nGifting Hamper",
        subtitle: "Premium dry fruit assortments, the ideal gift for any occasion.",
        linkUrl: "/shop?category=dry-fruits",
        imagePath: "/images/ai/banner_gifting_hamper_1775574567117.png",
        sortOrder: 3,
      },
    ],
  });

  await prisma.offer.deleteMany();
  await prisma.offer.createMany({
    data: [
      {
        title: "Free shipping over ₹500",
        description: "Add more to your cart and save on delivery.",
        discountValue: 0,
        isActive: true,
        sortOrder: 0,
        highlight: false,
      },
      {
        title: "Welcome coupon",
        description: "Use WELCOME10 on checkout.",
        couponCode: "WELCOME10",
        discountValue: 10,
        isActive: true,
        sortOrder: 1,
        highlight: true,
      },
    ],
  });

  await prisma.blogPost.deleteMany();
  await prisma.blogPost.createMany({
    data: [
      {
        title: "Why seasonal fruits taste better",
        slug: "why-seasonal-fruits-taste-better",
        excerpt: "Eating with the seasons means peak flavour and nutrition.",
        content: "<p>Seasonal produce is harvested at the right time, travels less, and tastes better...</p>",
        coverImage: "/images/ai/blog_fruit_bowl_1775574586356.png",
        publishedAt: new Date(),
        isPublished: true,
      },
      {
        title: "Health benefits of Dry Fruits",
        slug: "health-benefits-of-dry-fruits",
        excerpt: "Small bites, big impact on your heart and brain health.",
        content: "<p>Dry fruits are literal powerhouses of nutrients and essential oils...</p>",
        coverImage: "/images/ai/blog_dry_fruits_rustic_1775574606434.png",
        publishedAt: new Date(),
        isPublished: true,
      },
      {
        title: "The Farm-to-Table journey",
        slug: "farm-to-table-journey",
        excerpt: "How we ensure your fruits stay fresh from our farms to your door.",
        content: "<p>Our supply chain is designed to minimize time and maximize freshness...</p>",
        coverImage: "/images/ai/blog_farm_picking_1775574624868.png",
        publishedAt: new Date(),
        isPublished: true,
      },
      {
        title: "Top 5 Benefits of Almonds",
        slug: "top-5-benefits-of-almonds",
        excerpt: "Why you should make almonds a part of your daily diet.",
        content: "<p>Almonds are loaded with antioxidants, Vitamin E, and can assist with blood sugar control...</p>",
        publishedAt: new Date(),
        isPublished: true,
      },
      {
        title: "Creative Ways to Use Berries",
        slug: "creative-ways-to-use-berries",
        excerpt: "Explore delicious recipes incorporating fresh organic berries.",
        content: "<p>From smoothies and oatmeal to healthy desserts, berries add natural sweetness and vibrant color to any meal...</p>",
        publishedAt: new Date(),
        isPublished: true,
      },
    ],
  });

  await prisma.settingsGeneral.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      siteName: "BlissFruitz",
      email: "support@freshfruit.com",
      phone: "+91 98765 43210",
      address: "123 New Street, Fruit City, India",
      timezone: "Asia/Kolkata",
      language: "en",
    },
  });
  await prisma.settingsPayment.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      currency: "INR",
      codEnabled: true,
      razorpayEnabled: true,
      stripeEnabled: false,
      paypalEnabled: false,
      autoRefundEnabled: false,
    },
  });
  await prisma.settingsShipping.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      flatRate: 50,
      freeShippingMin: 500,
      deliveryEtaNote: "Express: ~20 min – 2 hrs where available",
    },
  });

  await prisma.settingsProductCatalog.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      skuPrefix: "BF-",
      inventoryLowThreshold: 10,
    },
  });

  await prisma.settingsBackup.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });

  await prisma.settingsMaintenance.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, enabled: false },
  });

  await prisma.settingsApiIntegrations.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });

  await prisma.settingsCouponDefaults.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });

  await prisma.settingsInvoiceTax.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });

  await prisma.settingsUiTheme.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });

  await prisma.settingsEmailNotifications.upsert({
    where: { id: 1 },
    update: {},
    create: {
      id: 1,
      orderConfirmSubject: "Order {{order_number}} confirmed",
      orderConfirmBody:
        "Hi {{customer_name}},\n\nThank you for your order. Total: {{order_total}}.\n\n— {{site_name}}",
      invoiceEmailSubject: "Invoice for order {{order_number}}",
      invoiceEmailBody: "Please find your invoice details for order {{order_number}}.\n\n— {{site_name}}",
    },
  });

  await prisma.settingsSecurity.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1, googleSignInEnabled: true },
  });

  await prisma.settingsAnalytics.upsert({
    where: { id: 1 },
    update: {},
    create: { id: 1 },
  });

  await prisma.coupon.deleteMany();
  await prisma.coupon.create({
    data: {
      code: "WELCOME10",
      description: "10% off your first order",
      discountType: "percent",
      discountValue: 10,
      minOrder: 200,
      maxDiscount: 100,
      isActive: true,
    },
  });

  const dbPath = resolve(root, "prisma", "dev.db");
  const dbExists = existsSync(dbPath);
  console.log(
    "Seed OK — admin login: admin@blissfruits.local / Admin123!\n" +
      `SQLite file: ${dbPath} (${dbExists ? "exists" : "missing — run: npx prisma db push"})`
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });
