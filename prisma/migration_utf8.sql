-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "Role" AS ENUM ('customer', 'admin');

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT,
    "googleId" TEXT,
    "fullName" TEXT NOT NULL,
    "phone" TEXT,
    "address" TEXT,
    "role" "Role" NOT NULL DEFAULT 'customer',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "userId" INTEGER NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "image" TEXT,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Product" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "sku" TEXT,
    "description" TEXT,
    "shortDescription" TEXT,
    "price" DOUBLE PRECISION NOT NULL,
    "comparePrice" DOUBLE PRECISION,
    "unit" TEXT NOT NULL DEFAULT 'kg',
    "stockQuantity" INTEGER NOT NULL DEFAULT 0,
    "imageMain" TEXT,
    "categoryId" INTEGER,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Product_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Cart" (
    "id" TEXT NOT NULL,
    "userId" INTEGER,
    "guestToken" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Cart_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CartLine" (
    "id" SERIAL NOT NULL,
    "cartId" TEXT NOT NULL,
    "productId" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,

    CONSTRAINT "CartLine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Order" (
    "id" SERIAL NOT NULL,
    "orderNumber" TEXT NOT NULL,
    "userId" INTEGER,
    "guestEmail" TEXT,
    "shippingName" TEXT NOT NULL,
    "shippingPhone" TEXT NOT NULL,
    "shippingAddress" TEXT NOT NULL,
    "shippingCity" TEXT NOT NULL,
    "shippingState" TEXT NOT NULL,
    "shippingPincode" TEXT NOT NULL,
    "notes" TEXT,
    "subtotal" DOUBLE PRECISION NOT NULL,
    "shippingAmount" DOUBLE PRECISION NOT NULL,
    "discountAmount" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "total" DOUBLE PRECISION NOT NULL,
    "couponCode" TEXT,
    "orderStatus" TEXT NOT NULL DEFAULT 'pending',
    "paymentStatus" TEXT NOT NULL DEFAULT 'pending',
    "paymentMethod" TEXT NOT NULL,
    "razorpayOrderId" TEXT,
    "razorpayPaymentId" TEXT,
    "trackingNumber" TEXT,
    "locationLink" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Order_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrderItem" (
    "id" SERIAL NOT NULL,
    "orderId" INTEGER NOT NULL,
    "productId" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "quantity" INTEGER NOT NULL,

    CONSTRAINT "OrderItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Coupon" (
    "id" SERIAL NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT,
    "discountType" TEXT NOT NULL,
    "discountValue" DOUBLE PRECISION NOT NULL,
    "minOrder" DOUBLE PRECISION,
    "maxDiscount" DOUBLE PRECISION,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "expiresAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "audience_segment" TEXT NOT NULL DEFAULT 'all',
    "segment_min_orders" INTEGER,
    "segment_max_orders" INTEGER,
    "segment_loyal_min_orders" INTEGER,
    "segment_max_account_age_days" INTEGER,
    "segment_min_account_age_days" INTEGER,

    CONSTRAINT "Coupon_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Review" (
    "id" SERIAL NOT NULL,
    "productId" INTEGER NOT NULL,
    "userId" INTEGER,
    "guestName" TEXT,
    "rating" INTEGER NOT NULL,
    "title" TEXT,
    "comment" TEXT,
    "approved" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Review_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Banner" (
    "id" SERIAL NOT NULL,
    "placement" TEXT NOT NULL DEFAULT 'hero',
    "title" TEXT NOT NULL,
    "subtitle" TEXT NOT NULL,
    "linkUrl" TEXT,
    "imagePath" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Banner_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Offer" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "couponCode" TEXT,
    "discountValue" DOUBLE PRECISION NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "highlight" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Offer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BlogPost" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "excerpt" TEXT,
    "content" TEXT NOT NULL,
    "coverImage" TEXT,
    "publishedAt" TIMESTAMP(3),
    "isPublished" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "BlogPost_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Address" (
    "id" SERIAL NOT NULL,
    "userId" INTEGER NOT NULL,
    "label" TEXT,
    "fullName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "line1" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "pincode" TEXT NOT NULL,
    "isDefault" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "Address_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings_general" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "site_name" TEXT NOT NULL DEFAULT 'BlissFruitz',
    "logo" TEXT,
    "favicon" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    "language" TEXT NOT NULL DEFAULT 'en',
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_general_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings_payment" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "cod_enabled" BOOLEAN NOT NULL DEFAULT true,
    "razorpay_enabled" BOOLEAN NOT NULL DEFAULT true,
    "stripe_enabled" BOOLEAN NOT NULL DEFAULT false,
    "paypal_enabled" BOOLEAN NOT NULL DEFAULT false,
    "auto_refund_enabled" BOOLEAN NOT NULL DEFAULT false,
    "razorpay_webhook_url" TEXT,
    "razorpay_key_id" TEXT,
    "razorpay_key_secret" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_payment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings_shipping" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "flat_rate" DOUBLE PRECISION NOT NULL DEFAULT 50,
    "free_shipping_min" DOUBLE PRECISION NOT NULL DEFAULT 500,
    "delivery_eta_note" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_shipping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings_product_catalog" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "default_import_category_id" INTEGER,
    "sku_auto_generate" BOOLEAN NOT NULL DEFAULT false,
    "sku_prefix" TEXT NOT NULL DEFAULT 'BF-',
    "inventory_alerts_enabled" BOOLEAN NOT NULL DEFAULT false,
    "inventory_low_threshold" INTEGER NOT NULL DEFAULT 10,
    "csv_bulk_upload_enabled" BOOLEAN NOT NULL DEFAULT false,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_product_catalog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings_backup" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "scheduled_local_enabled" BOOLEAN NOT NULL DEFAULT false,
    "scheduled_local_frequency" TEXT NOT NULL DEFAULT 'none',
    "local_retention_days" INTEGER NOT NULL DEFAULT 7,
    "cloud_backup_enabled" BOOLEAN NOT NULL DEFAULT false,
    "cloud_provider" TEXT NOT NULL DEFAULT 'none',
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_backup_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings_maintenance" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "enabled" BOOLEAN NOT NULL DEFAULT false,
    "message" TEXT NOT NULL DEFAULT 'We''re making improvements. Please check back soon.',
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_maintenance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings_api_integrations" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "rest_api_enabled" BOOLEAN NOT NULL DEFAULT false,
    "webhook_erp_url" TEXT,
    "webhook_crm_url" TEXT,
    "shiprocket_enabled" BOOLEAN NOT NULL DEFAULT false,
    "shiprocket_webhook_url" TEXT,
    "delhivery_enabled" BOOLEAN NOT NULL DEFAULT false,
    "delhivery_webhook_url" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_api_integrations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings_coupon_defaults" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "auto_apply_enabled" BOOLEAN NOT NULL DEFAULT false,
    "coupon_apply_mode" TEXT NOT NULL DEFAULT 'code_only',
    "auto_apply_min_order" DOUBLE PRECISION,
    "user_specific_codes_enabled" BOOLEAN NOT NULL DEFAULT false,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_coupon_defaults_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings_invoice_tax" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "tax_scheme" TEXT NOT NULL DEFAULT 'gst',
    "tax_label" TEXT NOT NULL DEFAULT 'GST',
    "default_tax_rate_percent" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "prices_tax_inclusive" BOOLEAN NOT NULL DEFAULT false,
    "invoice_prefix" TEXT NOT NULL DEFAULT 'INV-',
    "invoice_number_padding" INTEGER NOT NULL DEFAULT 4,
    "pdf_company_name" TEXT,
    "pdf_logo_url" TEXT,
    "per_product_tax_enabled" BOOLEAN NOT NULL DEFAULT false,
    "invoice_template" TEXT NOT NULL DEFAULT 'classic',
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_invoice_tax_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings_ui_theme" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "theme_mode" TEXT NOT NULL DEFAULT 'light',
    "primary_color" TEXT NOT NULL DEFAULT '#16a34a',
    "layout_preset" TEXT NOT NULL DEFAULT 'default',
    "custom_css" TEXT,
    "custom_js" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_ui_theme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings_email_notifications" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "smtp_enabled" BOOLEAN NOT NULL DEFAULT false,
    "smtp_host" TEXT,
    "smtp_port" INTEGER NOT NULL DEFAULT 587,
    "smtp_tls" BOOLEAN NOT NULL DEFAULT true,
    "smtp_user" TEXT,
    "smtp_password" TEXT,
    "smtp_from_email" TEXT,
    "smtp_from_name" TEXT,
    "sms_provider" TEXT NOT NULL DEFAULT 'none',
    "twilio_account_sid" TEXT,
    "twilio_auth_token" TEXT,
    "twilio_from_number" TEXT,
    "fast2sms_api_key" TEXT,
    "fast2sms_sender_id" TEXT,
    "push_enabled" BOOLEAN NOT NULL DEFAULT false,
    "push_provider" TEXT NOT NULL DEFAULT 'none',
    "fcm_server_key" TEXT,
    "order_confirm_subject" TEXT,
    "order_confirm_body" TEXT,
    "invoice_email_subject" TEXT,
    "invoice_email_body" TEXT,
    "notify_order_placed" BOOLEAN NOT NULL DEFAULT true,
    "notify_payment_received" BOOLEAN NOT NULL DEFAULT true,
    "notify_shipped" BOOLEAN NOT NULL DEFAULT true,
    "event_queue_enabled" BOOLEAN NOT NULL DEFAULT false,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_email_notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings_security" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "admin_two_factor_enabled" BOOLEAN NOT NULL DEFAULT false,
    "google_sign_in_enabled" BOOLEAN NOT NULL DEFAULT false,
    "google_client_id" TEXT,
    "google_client_secret" TEXT,
    "ip_allowlist_enabled" BOOLEAN NOT NULL DEFAULT false,
    "ip_allowlist_text" TEXT,
    "login_max_attempts" INTEGER NOT NULL DEFAULT 10,
    "login_lockout_minutes" INTEGER NOT NULL DEFAULT 15,
    "password_min_length" INTEGER NOT NULL DEFAULT 8,
    "password_require_upper" BOOLEAN NOT NULL DEFAULT false,
    "password_require_lower" BOOLEAN NOT NULL DEFAULT false,
    "password_require_number" BOOLEAN NOT NULL DEFAULT false,
    "password_require_symbol" BOOLEAN NOT NULL DEFAULT false,
    "session_timeout_minutes" INTEGER NOT NULL DEFAULT 10080,
    "audit_log_enabled" BOOLEAN NOT NULL DEFAULT false,
    "audit_log_retention_days" INTEGER NOT NULL DEFAULT 90,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_security_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "settings_analytics" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "google_analytics_id" TEXT,
    "facebook_pixel_id" TEXT,
    "conversion_track_purchase" BOOLEAN NOT NULL DEFAULT true,
    "conversion_track_add_to_cart" BOOLEAN NOT NULL DEFAULT true,
    "conversion_track_begin_checkout" BOOLEAN NOT NULL DEFAULT true,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "settings_analytics_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "contact_messages" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "subject" TEXT,
    "message" TEXT NOT NULL,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "contact_messages_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_googleId_key" ON "User"("googleId");

-- CreateIndex
CREATE UNIQUE INDEX "Session_token_key" ON "Session"("token");

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Product_slug_key" ON "Product"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Cart_userId_key" ON "Cart"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Cart_guestToken_key" ON "Cart"("guestToken");

-- CreateIndex
CREATE UNIQUE INDEX "CartLine_cartId_productId_key" ON "CartLine"("cartId", "productId");

-- CreateIndex
CREATE UNIQUE INDEX "Order_orderNumber_key" ON "Order"("orderNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Coupon_code_key" ON "Coupon"("code");

-- CreateIndex
CREATE UNIQUE INDEX "BlogPost_slug_key" ON "BlogPost"("slug");

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Product" ADD CONSTRAINT "Product_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Cart" ADD CONSTRAINT "Cart_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartLine" ADD CONSTRAINT "CartLine_cartId_fkey" FOREIGN KEY ("cartId") REFERENCES "Cart"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CartLine" ADD CONSTRAINT "CartLine_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Order" ADD CONSTRAINT "Order_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrderItem" ADD CONSTRAINT "OrderItem_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Review" ADD CONSTRAINT "Review_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Address" ADD CONSTRAINT "Address_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "settings_product_catalog" ADD CONSTRAINT "settings_product_catalog_default_import_category_id_fkey" FOREIGN KEY ("default_import_category_id") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;

