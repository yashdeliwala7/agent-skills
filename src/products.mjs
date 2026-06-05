function cleanImageUrl(value) {
  if (typeof value !== "string") {
    return "";
  }

  const trimmed = value.trim();

  if (!trimmed) {
    return "";
  }

  if (trimmed.startsWith("[") || trimmed.startsWith('"')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return cleanImageUrl(parsed[0]);
      }
      return cleanImageUrl(parsed);
    } catch {
      return trimmed.replace(/^[\["']+|[\]"']+$/g, "");
    }
  }

  return trimmed;
}

const FALLBACK_COLORS = ["#0f766e", "#9f1239", "#1d4ed8", "#7c2d12", "#6d28d9", "#374151"];

function escapeSvgText(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function createSeed(value) {
  return encodeURIComponent(
    String(value ?? "product")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 48) || "product",
  );
}

function getStableColor(id) {
  return FALLBACK_COLORS[Math.abs(Number(id) || 0) % FALLBACK_COLORS.length];
}

export function createPhotoFallbackImage(title = "Product", category = "Store", id = 0) {
  const seed = createSeed(`${category}-${title}-${id}`);
  return `https://picsum.photos/seed/${seed}/720/540`;
}

export function createFallbackImage(title = "Product", category = "Store", id = 0) {
  const safeTitle = escapeSvgText(title).slice(0, 34);
  const safeCategory = escapeSvgText(category).slice(0, 24);
  const color = getStableColor(id);
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="720" height="540" viewBox="0 0 720 540">
      <defs>
        <linearGradient id="bg" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stop-color="${color}"/>
          <stop offset="100%" stop-color="#111827"/>
        </linearGradient>
      </defs>
      <rect width="720" height="540" fill="url(#bg)"/>
      <rect x="68" y="64" width="584" height="412" rx="28" fill="rgba(255,255,255,0.12)" stroke="rgba(255,255,255,0.32)" stroke-width="2"/>
      <circle cx="560" cy="148" r="44" fill="rgba(255,255,255,0.18)"/>
      <path d="M178 356h246l-58-88-54 56-38-48-96 80z" fill="rgba(255,255,255,0.34)"/>
      <text x="92" y="196" fill="#ffffff" font-family="Arial, sans-serif" font-size="42" font-weight="700">${safeTitle}</text>
      <text x="92" y="250" fill="rgba(255,255,255,0.84)" font-family="Arial, sans-serif" font-size="24">${safeCategory}</text>
    </svg>
  `.trim();

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function getProductImage(product, normalizedProduct) {
  const productImages = Array.isArray(product?.images) ? product.images : [];
  const candidates = [product?.image, ...productImages, product?.category?.image];
  const image = candidates.map(cleanImageUrl).find((candidate) => candidate.startsWith("http"));

  return (
    image ||
    createPhotoFallbackImage(normalizedProduct.title, normalizedProduct.category, normalizedProduct.id)
  );
}

export function normalizeProduct(product) {
  const id = Number(product?.id);
  const price = Number(product?.price);

  if (!Number.isFinite(id) || !Number.isFinite(price) || price <= 0) {
    return null;
  }

  const normalizedProduct = {
    id,
    title: String(product?.title || "Untitled product").trim(),
    price,
    category: String(product?.category?.name || product?.category || "General").trim(),
    description: String(product?.description || "No description available.").trim(),
  };

  return {
    ...normalizedProduct,
    image: getProductImage(product, normalizedProduct),
  };
}

export function paginateProducts(products, page, pageSize) {
  const safePageSize = Math.max(1, Number(pageSize) || 1);
  const pageCount = Math.max(1, Math.ceil(products.length / safePageSize));
  const currentPage = Math.min(Math.max(1, Number(page) || 1), pageCount);
  const start = (currentPage - 1) * safePageSize;

  return {
    currentPage,
    pageCount,
    items: products.slice(start, start + safePageSize),
  };
}
