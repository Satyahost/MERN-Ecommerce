export const aiToolDefinitions = [
  {
    type: "function",
    name: "search_products",
    description:
      "Search the real E-Cart catalog by product name, description, category, budget, or availability. Use this for product discovery and recommendations.",
    parameters: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description:
            "Product name, keyword, or description. Use an empty string for general category searches.",
        },
        category: {
          type: "string",
          description:
            "Exact product category, or empty string if unspecified.",
        },
        limit: {
          type: "integer",
          minimum: 1,
          maximum: 10,
          description: "Maximum number of products to return.",
        },
        minPrice: {
          type: "number",
          minimum: 0,
          description: "Minimum price. Use 0 when no minimum is specified.",
        },
        maxPrice: {
          type: "number",
          minimum: 0,
          description:
            "Maximum price. Use 0 when no budget limit is specified.",
        },
        inStockOnly: {
          type: "boolean",
          description: "Return only products currently in stock when true.",
        },
        sortBy: {
          type: "string",
          enum: ["relevance", "price_low", "price_high", "rating", "newest"],
          description: "How to sort the products.",
        },
      },
      required: [
        "query",
        "category",
        "limit",
        "minPrice",
        "maxPrice",
        "inStockOnly",
        "sortBy",
      ],
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "get_product",
    description:
      "Retrieve complete details of a specific E-Cart product using its MongoDB ID.",
    parameters: {
      type: "object",
      properties: {
        productId: {
          type: "string",
          description: "MongoDB product ID.",
        },
      },
      required: ["productId"],
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "check_product_stock",
    description:
      "Check the latest stock quantity and availability of a product.",
    parameters: {
      type: "object",
      properties: {
        productId: {
          type: "string",
          description: "MongoDB product ID.",
        },
      },
      required: ["productId"],
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "compare_products",
    description:
      "Compare two or three products based on price, ratings, category, stock and reviews.",
    parameters: {
      type: "object",
      properties: {
        productIds: {
          type: "array",
          items: { type: "string" },
          minItems: 2,
          maxItems: 3,
          description: "MongoDB IDs of two or three products to compare.",
        },
      },
      required: ["productIds"],
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "get_categories",
    description: "List all product categories currently available in E-Cart.",
    parameters: {
      type: "object",
      properties: {},
      required: [],
      additionalProperties: false,
    },
  },
  {
    type: "function",
    name: "navigate_to_page",
    description:
      "Navigate customers to supported E-Cart pages when they explicitly request navigation.",
    parameters: {
      type: "object",
      properties: {
        page: {
          type: "string",
          enum: [
            "home",
            "products",
            "cart",
            "profile",
            "orders",
            "about",
            "contact",
            "login",
            "register",
          ],
        },
      },
      required: ["page"],
      additionalProperties: false,
    },
  },
];
