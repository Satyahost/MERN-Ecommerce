import mongoose from "mongoose";
import Product from "../models/productModel.js";

const escapeRegex = (value = "") =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const isValidProductId = (id) =>
  typeof id === "string" && mongoose.Types.ObjectId.isValid(id);

const serializeProduct = (product) => ({
  id: product._id.toString(),
  name: product.name,
  description: product.description,
  price: product.price,
  ratings: product.ratings ?? 0,
  numberOfReviews: product.numberOfReviews ?? 0,
  category: product.category,
  stock: product.stock ?? 0,
  inStock: (product.stock ?? 0) > 0,
  image: product.image?.[0]?.url || null,
});

// SMART PRODUCT SEARCH
export const searchProductsTool = async ({
  query = "",
  category = "",
  limit = 6,
  minPrice = 0,
  maxPrice = 0,
  inStockOnly = false,
  sortBy = "relevance",
}) => {
  const safeQuery = String(query).trim().slice(0, 100);
  const safeCategory = String(category).trim().slice(0, 80);
  const safeLimit = Math.min(Math.max(Number(limit) || 6, 1), 10);

  const min = Math.max(Number(minPrice) || 0, 0);
  const max = Math.max(Number(maxPrice) || 0, 0);

  if (max > 0 && min > max) {
    return {
      success: false,
      message: "Minimum price cannot exceed maximum price.",
    };
  }

  const filter = {};

  if (safeQuery) {
    const regex = {
      $regex: escapeRegex(safeQuery),
      $options: "i",
    };

    filter.$or = [{ name: regex }, { description: regex }, { category: regex }];
  }

  if (safeCategory) {
    filter.category = {
      $regex: `^${escapeRegex(safeCategory)}$`,
      $options: "i",
    };
  }

  if (min > 0 || max > 0) {
    filter.price = {};

    if (min > 0) filter.price.$gte = min;
    if (max > 0) filter.price.$lte = max;
  }

  if (inStockOnly) {
    filter.stock = { $gt: 0 };
  }

  const sortOptions = {
    relevance: { ratings: -1, numberOfReviews: -1, createdAt: -1 },
    price_low: { price: 1 },
    price_high: { price: -1 },
    rating: { ratings: -1, numberOfReviews: -1 },
    newest: { createdAt: -1 },
  };

  const sort = sortOptions[sortBy] || sortOptions.relevance;

  const products = await Product.find(filter).sort(sort).limit(safeLimit);

  return {
    success: true,
    count: products.length,
    products: products.map(serializeProduct),
    message:
      products.length > 0
        ? "Products found successfully."
        : "No matching products found. Try another search or budget.",
  };
};

// GET SINGLE PRODUCT
export const getProductTool = async ({ productId }) => {
  if (!isValidProductId(productId)) {
    return { success: false, message: "Invalid product ID." };
  }

  const product = await Product.findById(productId);

  if (!product) {
    return { success: false, message: "Product not found." };
  }

  return {
    success: true,
    product: serializeProduct(product),
  };
};

// CHECK STOCK
export const checkProductStockTool = async ({ productId }) => {
  if (!isValidProductId(productId)) {
    return { success: false, message: "Invalid product ID." };
  }

  const product = await Product.findById(productId).select(
    "name stock category",
  );

  if (!product) {
    return { success: false, message: "Product not found." };
  }

  const stock = product.stock ?? 0;

  return {
    success: true,
    productId: product._id.toString(),
    name: product.name,
    category: product.category,
    stock,
    inStock: stock > 0,
  };
};

// COMPARE PRODUCTS
export const compareProductsTool = async ({ productIds = [] }) => {
  if (
    !Array.isArray(productIds) ||
    productIds.length < 2 ||
    productIds.length > 3 ||
    !productIds.every(isValidProductId)
  ) {
    return {
      success: false,
      message: "Please provide two or three valid product IDs.",
    };
  }

  const uniqueIds = [...new Set(productIds)];

  if (uniqueIds.length !== productIds.length) {
    return {
      success: false,
      message: "Please provide different products for comparison.",
    };
  }

  const products = await Product.find({
    _id: { $in: uniqueIds },
  });

  const productMap = new Map(
    products.map((product) => [product._id.toString(), product]),
  );

  const orderedProducts = uniqueIds
    .map((id) => productMap.get(id))
    .filter(Boolean);

  return {
    success: true,
    count: orderedProducts.length,
    products: orderedProducts.map(serializeProduct),
    message:
      orderedProducts.length === uniqueIds.length
        ? "Products retrieved for comparison."
        : "Some requested products could not be found.",
  };
};

// GET CATEGORIES
export const getCategoriesTool = async () => {
  const categories = await Product.distinct("category");

  return {
    success: true,
    categories: categories.filter(Boolean).sort(),
  };
};

// NAVIGATION
const NAVIGATION_TARGETS = {
  home: { path: "/", label: "home" },
  products: { path: "/products", label: "products" },
  cart: { path: "/cart", label: "cart" },
  profile: { path: "/profile", label: "profile" },
  orders: { path: "/orders/user", label: "orders" },
  about: { path: "/about-us", label: "about us" },
  contact: { path: "/contact-us", label: "contact us" },
  login: { path: "/login", label: "login" },
  register: { path: "/register", label: "register" },
};

export const navigateToPageTool = async ({ page }) => {
  const target = NAVIGATION_TARGETS[page];

  if (!target) {
    return {
      success: false,
      message: "That page is not available through the assistant.",
    };
  }

  return {
    success: true,
    ...target,
  };
};

// REGISTER ALL TOOLS
export const aiToolHandlers = {
  search_products: searchProductsTool,
  get_product: getProductTool,
  check_product_stock: checkProductStockTool,
  compare_products: compareProductsTool,
  get_categories: getCategoriesTool,
  navigate_to_page: navigateToPageTool,
};
