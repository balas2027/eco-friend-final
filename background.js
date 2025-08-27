// Enhanced Gemini API Configuration
const GEMINI_API_KEY = "AIzaSyDOLCtMJf1mqIVGPWXlMWAMqHzfQXEMlzs";
const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent";

// Enhanced product category mapping for better alternatives
const ENHANCED_CATEGORY_MAPPING = {
  electronics: [
    "phone",
    "laptop",
    "tablet",
    "headphones",
    "speaker",
    "charger",
    "cable",
    "mouse",
    "keyboard",
  ],
  clothing: [
    "shirt",
    "t-shirt",
    "dress",
    "jeans",
    "jacket",
    "shoes",
    "sneakers",
    "boots",
    "clothing",
  ],
  home: [
    "furniture",
    "chair",
    "table",
    "bed",
    "sofa",
    "lamp",
    "curtain",
    "pillow",
    "blanket",
  ],
  kitchen: [
    "utensils",
    "plate",
    "bowl",
    "cup",
    "bottle",
    "container",
    "cookware",
    "appliance",
  ],
  personal_care: [
    "shampoo",
    "soap",
    "toothbrush",
    "skincare",
    "cosmetic",
    "perfume",
    "deodorant",
  ],
  toys: ["toy", "game", "puzzle", "doll", "car", "educational", "kids"],
  sports: [
    "fitness",
    "yoga",
    "sports",
    "exercise",
    "gym",
    "outdoor",
    "bicycle",
  ],
  books: ["book", "novel", "textbook", "magazine", "journal", "notebook"],
  food: ["snack", "organic", "health", "supplement", "tea", "coffee", "food"],
};

// AI-powered product sustainability analysis with enhanced details
async function analyzeProductWithGemini(
  productTitle,
  productUrl = "",
  productImage = ""
) {
  const prompt = `
Analyze the sustainability of this product for SDG 12 (Responsible Consumption and Production):

Product: "${productTitle}"
URL: ${productUrl}
${productImage ? `Image Available: Yes` : ""}

Please provide a comprehensive analysis in the following JSON format:
{
  "sustainability_rating": "Eco-Friendly" | "Moderate" | "Not Eco-Friendly",
  "confidence_score": 0-100,
  "category": "electronics|clothing|home|kitchen|personal_care|toys|sports|books|food|other",
  "environmental_impact": {
    "materials": "Detailed analysis of materials used and their sustainability",
    "manufacturing": "Manufacturing process sustainability assessment",
    "durability": "Product lifespan, repairability, and long-term value",
    "end_of_life": "Disposal, recycling, and biodegradability considerations",
    "carbon_footprint": "Transportation and energy impact assessment"
  },
  "sustainability_scores": {
    "materials": 0-10,
    "manufacturing": 0-10,
    "durability": 0-10,
    "packaging": 0-10,
    "brand_ethics": 0-10
  },
  "key_factors": [
    "List of 4-6 specific factors affecting sustainability"
  ],
  "certifications": [
    "List any relevant certifications like organic, fair trade, energy star, etc."
  ],
  "description": "2-3 sentence explanation of the rating with specific reasoning",
  "improvement_suggestions": [
    "3-4 specific ways this product type could be more sustainable"
  ],
  "red_flags": [
    "List any concerning sustainability issues"
  ],
  "green_highlights": [
    "List any positive sustainability features"
  ]
}

Consider factors like:
- Raw materials (renewable, recycled, biodegradable, toxic chemicals)
- Manufacturing (energy efficiency, waste, water usage, worker conditions)
- Packaging (minimal, recyclable, plastic-free, biodegradable)
- Product lifespan (durability, repairability, upgrade options)
- End-of-life (recyclable, compostable, proper disposal methods)
- Brand practices (sustainability commitments, certifications, transparency)
- Supply chain (local sourcing, transportation emissions)
- Usage impact (energy consumption, water usage during use)

Be specific and evidence-based. Consider both direct product impact and broader lifecycle implications.
`;

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.2,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 2048,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const analysisText = data.candidates[0].content.parts[0].text;

    let analysis;
    try {
      const jsonMatch =
        analysisText.match(/```json\n?(.*?)\n?```/s) ||
        analysisText.match(/\{.*\}/s);
      const jsonStr = jsonMatch ? jsonMatch[1] || jsonMatch[0] : analysisText;
      analysis = JSON.parse(jsonStr);
    } catch (parseError) {
      console.warn("Failed to parse Gemini JSON response, using fallback");
      return createFallbackAnalysis(productTitle);
    }

    const rating = analysis.sustainability_rating;
    let emoji, color;

    switch (rating) {
      case "Eco-Friendly":
        emoji = "🌱";
        color = "#22c55e";
        break;
      case "Moderate":
        emoji = "⚠️";
        color = "#f59e0b";
        break;
      case "Not Eco-Friendly":
      default:
        emoji = "❌";
        color = "#ef4444";
        break;
    }

    return {
      rating,
      emoji,
      description: analysis.description,
      color,
      confidence: analysis.confidence_score,
      category: analysis.category,
      detailedAnalysis: analysis,
      aiPowered: true,
    };
  } catch (error) {
    console.error("Gemini API error:", error);
    return createFallbackAnalysis(productTitle);
  }
}

// Enhanced alternative generation with real product matching
async function generateEnhancedAlternatives(
  productTitle,
  productCategory,
  isAmazon = true,
  originalImage = ""
) {
  const platform = isAmazon ? "Amazon India" : "Flipkart";
  const prompt = `
For this product: "${productTitle}" (Category: ${productCategory})
Platform: ${platform}

Generate 4 specific, real sustainable alternatives that are:
1. Actually available on ${platform} in India
2. Significantly more environmentally friendly
3. Functionally equivalent or better
4. Include specific brand names and models when possible

Provide response in this JSON format:
{
  "alternatives": [
    {
      "name": "Specific product name with brand (e.g., 'Bamboo India Eco Water Bottle 750ml')",
      "brand": "Brand name if known",
      "sustainability_benefit": "Specific sustainability improvement (50-80 characters)",
      "key_features": ["feature1", "feature2", "feature3"],
      "price_range": "Approximate price range in INR",
      "search_terms": "Exact search terms to find this on platform",
      "availability_confidence": 1-10,
      "sustainability_rating": "High|Medium|Low improvement over original"
    }
  ]
}

Focus on:
- Real products with specific brand names (Bamboo India, EcoSoul, etc.)
- Clear sustainability improvements (materials, certifications, durability)
- Products likely to be available on ${platform}
- Accurate pricing for Indian market
- Search terms that will find actual products

Categories to consider for ${productCategory}:
- Look for certified organic, bamboo, recycled materials
- Energy-efficient versions for electronics
- Sustainable fashion brands for clothing
- Eco-friendly personal care brands
- Fair trade options where applicable

Be specific and realistic about product availability.
`;

  try {
    const response = await fetch(`${GEMINI_API_URL}?key=${GEMINI_API_KEY}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.3,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1500,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API error: ${response.status}`);
    }

    const data = await response.json();
    const responseText = data.candidates[0].content.parts[0].text;

    let alternatives;
    try {
      const jsonMatch =
        responseText.match(/```json\n?(.*?)\n?```/s) ||
        responseText.match(/\{.*\}/s);
      const jsonStr = jsonMatch ? jsonMatch[1] || jsonMatch[0] : responseText;
      alternatives = JSON.parse(jsonStr);
    } catch (parseError) {
      console.warn(
        "Failed to parse alternatives JSON, using enhanced fallback"
      );
      return createEnhancedFallbackAlternatives(
        productTitle,
        productCategory,
        isAmazon
      );
    }

    const baseUrl = isAmazon
      ? "https://www.amazon.in/s?k="
      : "https://www.flipkart.com/search?q=";

    return alternatives.alternatives.map((alt) => ({
      name: alt.name,
      brand: alt.brand || "Various",
      benefit: alt.sustainability_benefit,
      features: alt.key_features || [],
      priceRange: alt.price_range || "Price varies",
      url: baseUrl + encodeURIComponent(alt.search_terms),
      confidence: alt.availability_confidence || 7,
      sustainabilityImprovement: alt.sustainability_rating || "Medium",
    }));
  } catch (error) {
    console.error("Gemini alternatives error:", error);
    return createEnhancedFallbackAlternatives(
      productTitle,
      productCategory,
      isAmazon
    );
  }
}

// Determine product category from title
function categorizeProduct(productTitle) {
  const title = productTitle.toLowerCase();

  for (const [category, keywords] of Object.entries(
    ENHANCED_CATEGORY_MAPPING
  )) {
    if (keywords.some((keyword) => title.includes(keyword))) {
      return category;
    }
  }
  return "other";
}

// Enhanced fallback alternatives with category-specific suggestions
function createEnhancedFallbackAlternatives(productTitle, category, isAmazon) {
  const baseUrl = isAmazon
    ? "https://www.amazon.in/s?k="
    : "https://www.flipkart.com/search?q=";

  const categoryAlternatives = {
    electronics: [
      {
        name: "Refurbished Electronics",
        search: "refurbished certified",
        benefit: "Reduces electronic waste",
      },
      {
        name: "Energy Efficient Models",
        search: "energy efficient eco",
        benefit: "Lower power consumption",
      },
      {
        name: "Solar Powered Devices",
        search: "solar powered eco",
        benefit: "Renewable energy powered",
      },
    ],
    clothing: [
      {
        name: "Organic Cotton Clothing",
        search: "organic cotton certified",
        benefit: "Pesticide-free farming",
      },
      {
        name: "Bamboo Fabric Apparel",
        search: "bamboo fabric clothing",
        benefit: "Sustainable fast-growing material",
      },
      {
        name: "Recycled Material Clothing",
        search: "recycled polyester eco",
        benefit: "Made from plastic waste",
      },
    ],
    home: [
      {
        name: "Bamboo Furniture",
        search: "bamboo furniture sustainable",
        benefit: "Renewable fast-growing wood",
      },
      {
        name: "Reclaimed Wood Items",
        search: "reclaimed wood furniture",
        benefit: "Repurposed materials",
      },
      {
        name: "Cork Products",
        search: "cork eco friendly",
        benefit: "Renewable bark harvest",
      },
    ],
    kitchen: [
      {
        name: "Stainless Steel Utensils",
        search: "stainless steel reusable",
        benefit: "Durable and recyclable",
      },
      {
        name: "Glass Food Storage",
        search: "glass food container",
        benefit: "Non-toxic and reusable",
      },
      {
        name: "Bamboo Kitchen Items",
        search: "bamboo kitchen utensils",
        benefit: "Biodegradable material",
      },
    ],
    personal_care: [
      {
        name: "Organic Skincare",
        search: "organic natural skincare",
        benefit: "Chemical-free ingredients",
      },
      {
        name: "Zero Waste Beauty",
        search: "zero waste plastic free",
        benefit: "Minimal packaging impact",
      },
      {
        name: "Ayurvedic Products",
        search: "ayurvedic natural organic",
        benefit: "Traditional sustainable ingredients",
      },
    ],
  };

  const alternatives = categoryAlternatives[category] || [
    {
      name: "Eco-Friendly Alternative",
      search: "eco friendly sustainable",
      benefit: "Environmentally conscious choice",
    },
    {
      name: "Organic Version",
      search: "organic natural",
      benefit: "Natural and biodegradable",
    },
    {
      name: "Recycled Material Option",
      search: "recycled eco",
      benefit: "Made from recycled materials",
    },
  ];

  return alternatives.map((alt) => ({
    name: `${alt.name} - ${productTitle.split(" ")[0]}`,
    brand: "Various Eco Brands",
    benefit: alt.benefit,
    features: ["Sustainable", "Eco-friendly", "Better for environment"],
    priceRange: "Competitive pricing",
    url:
      baseUrl +
      encodeURIComponent(`${alt.search} ${productTitle.split(" ")[0]}`),
    confidence: 6,
    sustainabilityImprovement: "Medium",
  }));
}

// Fallback analysis function
function createFallbackAnalysis(productTitle) {
  const title = productTitle.toLowerCase();
  const category = categorizeProduct(productTitle);

  const ecoKeywords = [
    "bamboo",
    "organic",
    "sustainable",
    "eco",
    "natural",
    "recycled",
    "biodegradable",
  ];
  const badKeywords = [
    "plastic",
    "disposable",
    "single-use",
    "synthetic",
    "chemical",
  ];

  const hasEco = ecoKeywords.some((keyword) => title.includes(keyword));
  const hasBad = badKeywords.some((keyword) => title.includes(keyword));

  if (hasEco && !hasBad) {
    return {
      rating: "Eco-Friendly",
      emoji: "🌱",
      description:
        "This product appears to have sustainable characteristics based on keywords.",
      color: "#22c55e",
      confidence: 70,
      category: category,
      aiPowered: false,
    };
  } else if (hasBad) {
    return {
      rating: "Not Eco-Friendly",
      emoji: "❌",
      description:
        "This product may have environmental concerns based on materials or design.",
      color: "#ef4444",
      confidence: 75,
      category: category,
      aiPowered: false,
    };
  } else {
    return {
      rating: "Moderate",
      emoji: "⚠️",
      description:
        "This product has mixed sustainability characteristics requiring further review.",
      color: "#f59e0b",
      confidence: 60,
      category: category,
      aiPowered: false,
    };
  }
}

// Enhanced message listener with image support
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "analyzeProduct") {
    const category = categorizeProduct(request.productTitle);

    analyzeProductWithGemini(
      request.productTitle,
      request.productUrl,
      request.productImage || ""
    )
      .then(async (analysis) => {
        const alternatives = await generateEnhancedAlternatives(
          request.productTitle,
          analysis.category || category,
          request.isAmazon
        );

        const result = {
          productTitle: request.productTitle,
          productUrl: request.productUrl,
          productImage: request.productImage || "",
          productPrice: request.productPrice || "",
          category: analysis.category || category,
          analysis,
          alternatives,
          timestamp: Date.now(),
        };

        chrome.storage.local.set({ lastAnalysis: result });
        sendResponse(result);
      })
      .catch((error) => {
        console.error("Enhanced analysis failed:", error);
        const fallbackAnalysis = createFallbackAnalysis(request.productTitle);
        const fallbackAlternatives = createEnhancedFallbackAlternatives(
          request.productTitle,
          fallbackAnalysis.category,
          request.isAmazon
        );

        const result = {
          productTitle: request.productTitle,
          productUrl: request.productUrl,
          productImage: request.productImage || "",
          productPrice: request.productPrice || "",
          category: fallbackAnalysis.category,
          analysis: fallbackAnalysis,
          alternatives: fallbackAlternatives,
          timestamp: Date.now(),
        };

        chrome.storage.local.set({ lastAnalysis: result });
        sendResponse(result);
      });

    return true;
  }

  if (request.action === "getLastAnalysis") {
    chrome.storage.local.get(["lastAnalysis"], (data) => {
      sendResponse(data.lastAnalysis || null);
    });
    return true;
  }
});

chrome.runtime.onInstalled.addListener(() => {
  console.log(
    "Enhanced EcoChoice Extension with Advanced AI Analysis installed successfully!"
  );
});
