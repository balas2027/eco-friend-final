// Enhanced Content script to extract comprehensive product information

class EnhancedProductExtractor {
  constructor() {
    this.isAmazon = window.location.hostname.includes("amazon");
    this.isFlipkart = window.location.hostname.includes("flipkart");
    this.extractionAttempts = 0;
    this.maxAttempts = 5;
    this.init();
  }

  init() {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", () =>
        this.waitAndExtract()
      );
    } else {
      this.waitAndExtract();
    }
  }

  waitAndExtract() {
    // Wait for dynamic content to load, then extract
    setTimeout(() => this.extractAndAnalyze(), 1500);

    // Also try after images load
    window.addEventListener("load", () => {
      setTimeout(() => this.extractAndAnalyze(), 2000);
    });
  }

  extractProductTitle() {
    let productTitle = "";

    if (this.isAmazon) {
      const titleSelectors = [
        "#productTitle",
        'span[data-a-size="large"]',
        ".a-size-large.product-title-word-break",
        "span.a-size-large.a-color-base",
        "h1.a-size-large span",
        '[id="productTitle"] span',
        ".product-title",
        ".a-text-normal",
      ];

      for (const selector of titleSelectors) {
        const element = document.querySelector(selector);
        if (element && element.textContent && element.textContent.trim()) {
          productTitle = element.textContent.trim();
          break;
        }
      }
    } else if (this.isFlipkart) {
      const titleSelectors = [
        ".B_NuCI",
        "span.B_NuCI",
        "h1.yhB1nd",
        "span.yhB1nd",
        '[data-testid="product-title"]',
        ".G6XhBx",
        "h1 span",
        "._35KyD6",
        ".yhB1nd",
      ];

      for (const selector of titleSelectors) {
        const element = document.querySelector(selector);
        if (element && element.textContent && element.textContent.trim()) {
          productTitle = element.textContent.trim();
          break;
        }
      }
    }

    if (!productTitle) {
      const urlPath = window.location.pathname;
      if (this.isAmazon) {
        const match = urlPath.match(/\/([^\/]+)\/dp\//);
        if (match) {
          productTitle = decodeURIComponent(match[1]).replace(/-/g, " ");
        }
      } else if (this.isFlipkart) {
        const match = urlPath.match(/\/([^\/]+)\/p\//);
        if (match) {
          productTitle = decodeURIComponent(match[1]).replace(/-/g, " ");
        }
      }
    }

    if (!productTitle && document.title) {
      productTitle = document.title.split("-")[0].split("|")[0].trim();
    }

    return productTitle;
  }

  extractProductImage() {
    let productImage = "";

    if (this.isAmazon) {
      const imageSelectors = [
        "#landingImage",
        ".a-dynamic-image",
        '[data-a-image-name="landingImage"]',
        "#imgBlkFront",
        ".a-spacing-small img",
        "#main-image img",
        ".image.item img",
      ];

      for (const selector of imageSelectors) {
        const element = document.querySelector(selector);
        if (element && element.src && !element.src.includes("data:")) {
          productImage = element.src;
          // Get high-res version if possible
          if (productImage.includes("._")) {
            productImage = productImage.replace(/\._[^.]*\./, ".");
          }
          break;
        }
      }
    } else if (this.isFlipkart) {
      const imageSelectors = [
        '._396cs4[data-testid="product-image"]',
        "._2r_T1I img",
        ".CXW8mj img",
        "._396cs4 img",
        "._2TstHV img",
        ".q6DClP img",
        "._1BweYy img",
      ];

      for (const selector of imageSelectors) {
        const element = document.querySelector(selector);
        if (element && element.src && !element.src.includes("data:")) {
          productImage = element.src;
          // Get high-res version
          if (productImage.includes("?")) {
            productImage = productImage.split("?")[0];
          }
          // Replace small image indicators with large
          productImage = productImage.replace(/\/\d+x\d+\//, "/832x832/");
          break;
        }
      }
    }

    return productImage;
  }

  extractProductPrice() {
    let productPrice = "";

    if (this.isAmazon) {
      const priceSelectors = [
        ".a-price-whole",
        ".a-offscreen",
        ".a-price .a-offscreen",
        ".a-text-price .a-offscreen",
        ".a-price-symbol + .a-price-whole",
        ".a-color-price.a-text-bold",
        ".a-size-medium.a-color-price",
      ];

      for (const selector of priceSelectors) {
        const element = document.querySelector(selector);
        if (element && element.textContent && element.textContent.trim()) {
          productPrice = element.textContent.trim();
          if (productPrice.includes("₹") || productPrice.includes("Rs")) {
            break;
          }
        }
      }
    } else if (this.isFlipkart) {
      const priceSelectors = [
        "._30jeq3._16Jk6d",
        "._1_WHN1",
        ".CEmiEU ._16Jk6d",
        "._16Jk6d",
        "._25b18c",
        "._30jeq3",
        ".CEmiEU div div",
      ];

      for (const selector of priceSelectors) {
        const element = document.querySelector(selector);
        if (element && element.textContent && element.textContent.trim()) {
          const text = element.textContent.trim();
          if (text.includes("₹") || text.includes("Rs")) {
            productPrice = text;
            break;
          }
        }
      }
    }

    return productPrice;
  }

  extractBrandInfo() {
    let brand = "";

    if (this.isAmazon) {
      const brandSelectors = [
        '.a-link-normal[data-attribute="brand"]',
        "#bylineInfo",
        ".author.notFaded",
        ".a-size-small.a-color-secondary",
        "span.a-size-base",
      ];

      for (const selector of brandSelectors) {
        const element = document.querySelector(selector);
        if (
          element &&
          element.textContent &&
          (element.textContent.includes("Brand:") ||
            element.textContent.includes("by "))
        ) {
          brand = element.textContent.replace(/Brand:\s*|by\s*/i, "").trim();
          break;
        }
      }
    } else if (this.isFlipkart) {
      const brandSelectors = [".G6XhBx", ".yhB1nd + div", "._2B099V"];

      for (const selector of brandSelectors) {
        const element = document.querySelector(selector);
        if (
          element &&
          element.textContent &&
          element.textContent.trim() &&
          element.textContent.length < 50
        ) {
          brand = element.textContent.trim();
          break;
        }
      }
    }

    return brand;
  }

  extractRating() {
    let rating = "";
    let reviewCount = "";

    if (this.isAmazon) {
      const ratingElement = document.querySelector(
        '.a-icon-alt, [data-hook="average-star-rating"] .a-icon-alt'
      );
      if (ratingElement && ratingElement.textContent) {
        rating = ratingElement.textContent.match(/[\d.]+/)?.[0] || "";
      }

      const reviewElement = document.querySelector(
        '#acrCustomerReviewText, [data-hook="total-review-count"]'
      );
      if (reviewElement && reviewElement.textContent) {
        reviewCount = reviewElement.textContent.match(/[\d,]+/)?.[0] || "";
      }
    } else if (this.isFlipkart) {
      const ratingElement = document.querySelector("._3LWZlK, .XQDdHH");
      if (ratingElement && ratingElement.textContent) {
        rating = ratingElement.textContent.trim();
      }

      const reviewElement = document.querySelector(
        "._2_R_DZ span, .row._2afbiS"
      );
      if (reviewElement && reviewElement.textContent) {
        reviewCount = reviewElement.textContent.match(/[\d,]+/)?.[0] || "";
      }
    }

    return { rating, reviewCount };
  }

  extractProductDetails() {
    const productTitle = this.extractProductTitle();
    const productUrl = window.location.href;
    const productImage = this.extractProductImage();
    const productPrice = this.extractProductPrice();
    const brand = this.extractBrandInfo();
    const { rating, reviewCount } = this.extractRating();

    // Extract category from breadcrumbs or URL
    let category = this.extractCategory();

    return {
      title: productTitle,
      url: productUrl,
      image: productImage,
      price: productPrice,
      brand: brand,
      rating: rating,
      reviewCount: reviewCount,
      category: category,
      isAmazon: this.isAmazon,
      isFlipkart: this.isFlipkart,
      timestamp: Date.now(),
    };
  }

  extractCategory() {
    let category = "";

    if (this.isAmazon) {
      const breadcrumbSelectors = [
        "#wayfinding-breadcrumbs_feature_div li:last-child",
        ".a-list-item.a-breadcrumb-link",
        "#nav-subnav a.nav-a",
      ];

      for (const selector of breadcrumbSelectors) {
        const elements = document.querySelectorAll(selector);
        if (
          elements.length > 1 &&
          elements[elements.length - 2] &&
          elements[elements.length - 2].textContent
        ) {
          category = elements[elements.length - 2].textContent.trim();
          if (category) break;
        }
      }
    } else if (this.isFlipkart) {
      const breadcrumbSelectors = ["._2whKao", ".aMaAEs a"];

      for (const selector of breadcrumbSelectors) {
        const elements = document.querySelectorAll(selector);
        if (
          elements.length > 1 &&
          elements[elements.length - 2] &&
          elements[elements.length - 2].textContent
        ) {
          category = elements[elements.length - 2].textContent.trim();
          if (category) break;
        }
      }
    }

    return category;
  }

  async extractAndAnalyze() {
    try {
      const productDetails = this.extractProductDetails();

      if (productDetails.title && productDetails.title.length > 3) {
        console.log("EcoChoice Enhanced: Product detected:", {
          title: productDetails.title,
          image: productDetails.image ? "Found" : "Not found",
          price: productDetails.price || "Not found",
          brand: productDetails.brand || "Not found",
        });

        // Send enhanced data to background script
        chrome.runtime.sendMessage(
          {
            action: "analyzeProduct",
            productTitle: productDetails.title,
            productUrl: productDetails.url,
            productImage: productDetails.image,
            productPrice: productDetails.price,
            productBrand: productDetails.brand,
            productRating: productDetails.rating,
            productReviewCount: productDetails.reviewCount,
            productCategory: productDetails.category,
            isAmazon: this.isAmazon,
          },
          (response) => {
            if (response) {
              console.log(
                "EcoChoice Enhanced: Analysis complete:",
                response.analysis.rating
              );

              // Store comprehensive product details
              chrome.storage.local.set({
                lastProductDetails: productDetails,
                lastAnalysis: response,
              });

              // Show enhanced page indicator
              this.addEnhancedPageIndicator(response.analysis, productDetails);
            }
          }
        );
      } else if (this.extractionAttempts < this.maxAttempts) {
        // Retry extraction if product title not found
        this.extractionAttempts++;
        console.log(
          `EcoChoice: Retry extraction attempt ${this.extractionAttempts}`
        );
        setTimeout(() => this.extractAndAnalyze(), 2000);
      } else {
        console.log(
          "EcoChoice Enhanced: Could not extract product title after multiple attempts"
        );
      }
    } catch (error) {
      console.error(
        "EcoChoice Enhanced: Error extracting product details:",
        error
      );
    }
  }

  addEnhancedPageIndicator(analysis, productDetails) {
    // Remove existing indicator
    const existingIndicator = document.getElementById("ecochoice-indicator");
    if (existingIndicator) existingIndicator.remove();

    // Create enhanced floating indicator with product info
    const indicator = document.createElement("div");
    indicator.id = "ecochoice-indicator";
    indicator.innerHTML = `
      <div style="
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${analysis.color};
        color: white;
        padding: 12px 16px;
        border-radius: 16px;
        font-size: 13px;
        font-weight: 600;
        z-index: 10000;
        box-shadow: 0 8px 24px rgba(0,0,0,0.3);
        font-family: 'Segoe UI', Arial, sans-serif;
        cursor: pointer;
        transition: all 0.3s ease;
        max-width: 280px;
        backdrop-filter: blur(10px);
      " onmouseover="this.style.transform='scale(1.05) translateY(-2px)'" onmouseout="this.style.transform='scale(1) translateY(0)'">
        <div style="display: flex; align-items: center; gap: 8px; margin-bottom: 4px;">
          <span style="font-size: 20px;">${analysis.emoji}</span>
          <span>${analysis.rating}</span>
          ${
            analysis.aiPowered
              ? '<span style="background: rgba(255,255,255,0.3); padding: 1px 6px; border-radius: 8px; font-size: 10px;">AI</span>'
              : ""
          }
        </div>
        <div style="font-size: 11px; opacity: 0.9; font-weight: 400;">
          ${productDetails.price ? `${productDetails.price} • ` : ""}${
      analysis.confidence
        ? `${analysis.confidence}% confidence`
        : "Click for details"
    }
        </div>
      </div>
    `;

    // Enhanced click handler
    indicator.addEventListener("click", () => {
      this.showQuickPreview(analysis, productDetails);
    });

    document.body.appendChild(indicator);

    // Auto-fade after 8 seconds
    setTimeout(() => {
      if (indicator && indicator.parentNode) {
        indicator.style.opacity = "0.8";
        setTimeout(() => {
          if (indicator && indicator.parentNode) {
            indicator.style.opacity = "0.6";
          }
        }, 3000);
      }
    }, 8000);
  }

  showQuickPreview(analysis, productDetails) {
    // Create modal overlay
    const overlay = document.createElement("div");
    overlay.id = "ecochoice-preview-overlay";
    overlay.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0,0,0,0.7);
      z-index: 10001;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: 'Segoe UI', Arial, sans-serif;
    `;

    const modal = document.createElement("div");
    modal.style.cssText = `
      background: white;
      border-radius: 16px;
      padding: 24px;
      max-width: 400px;
      max-height: 80vh;
      overflow-y: auto;
      box-shadow: 0 20px 40px rgba(0,0,0,0.3);
    `;

    modal.innerHTML = `
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px;">
        <h3 style="margin: 0; color: #333; font-size: 18px;">EcoChoice Analysis</h3>
        <button id="close-preview" style="background: none; border: none; font-size: 24px; cursor: pointer; color: #666;">&times;</button>
      </div>
      
      ${
        productDetails.image
          ? `<img src="${productDetails.image}" style="width: 100%; max-height: 200px; object-fit: contain; border-radius: 8px; margin-bottom: 16px;">`
          : ""
      }
      
      <div style="text-align: center; margin-bottom: 20px; padding: 16px; background: ${
        analysis.color
      }20; border-radius: 12px; border-left: 4px solid ${analysis.color};">
        <div style="font-size: 32px; margin-bottom: 8px;">${
          analysis.emoji
        }</div>
        <div style="font-size: 18px; font-weight: 600; color: ${
          analysis.color
        }; margin-bottom: 4px;">${analysis.rating}</div>
        <div style="font-size: 14px; color: #666;">${analysis.description}</div>
        ${
          analysis.confidence
            ? `<div style="font-size: 12px; color: #999; margin-top: 8px;">Confidence: ${analysis.confidence}%</div>`
            : ""
        }
      </div>
      
      <div style="font-size: 14px; color: #333; line-height: 1.4; margin-bottom: 20px;">
        <strong>Product:</strong> ${productDetails.title}<br>
        ${
          productDetails.brand
            ? `<strong>Brand:</strong> ${productDetails.brand}<br>`
            : ""
        }
        ${
          productDetails.price
            ? `<strong>Price:</strong> ${productDetails.price}<br>`
            : ""
        }
        ${
          productDetails.rating
            ? `<strong>Rating:</strong> ${productDetails.rating}${
                productDetails.reviewCount
                  ? ` (${productDetails.reviewCount} reviews)`
                  : ""
              }<br>`
            : ""
        }
      </div>
      
      <div style="text-align: center;">
        <button id="open-extension" style="
          background: #22c55e;
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          font-size: 14px;
          cursor: pointer;
          font-weight: 600;
          transition: background 0.2s;
        " onmouseover="this.style.background='#16a34a'" onmouseout="this.style.background='#22c55e'">
          View Detailed Analysis & Alternatives
        </button>
      </div>
    `;

    overlay.appendChild(modal);
    document.body.appendChild(overlay);

    // Event listeners
    document.getElementById("close-preview").addEventListener("click", () => {
      document.body.removeChild(overlay);
    });

    document.getElementById("open-extension").addEventListener("click", () => {
      alert(
        "Click the EcoChoice extension icon in your browser toolbar to see detailed sustainability analysis and eco-friendly alternatives!"
      );
      document.body.removeChild(overlay);
    });

    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) {
        document.body.removeChild(overlay);
      }
    });
  }
}

// Initialize enhanced extractor with better detection
if (
  window.location.pathname.includes("/dp/") ||
  window.location.pathname.includes("/p/")
) {
  new EnhancedProductExtractor();
}

// Enhanced URL change detection for SPAs
let currentUrl = location.href;
const urlCheckInterval = setInterval(() => {
  if (location.href !== currentUrl) {
    currentUrl = location.href;
    if (
      window.location.pathname.includes("/dp/") ||
      window.location.pathname.includes("/p/")
    ) {
      setTimeout(() => new EnhancedProductExtractor(), 2500);
    }
  }
}, 1000);

// Observer for dynamic content changes
const observer = new MutationObserver((mutations) => {
  mutations.forEach((mutation) => {
    if (mutation.type === "childList" && mutation.addedNodes.length > 0) {
      const hasProductContent = Array.from(mutation.addedNodes).some(
        (node) =>
          node.nodeType === 1 &&
          (node.querySelector(
            "#productTitle, .B_NuCI, #landingImage, ._396cs4"
          ) ||
            node.id === "productTitle" ||
            node.classList?.contains("B_NuCI"))
      );

      if (hasProductContent) {
        setTimeout(() => {
          if (
            window.location.pathname.includes("/dp/") ||
            window.location.pathname.includes("/p/")
          ) {
            new EnhancedProductExtractor();
          }
        }, 1500);
      }
    }
  });
});

observer.observe(document.body, {
  childList: true,
  subtree: true,
});

// Cleanup on unload
window.addEventListener("beforeunload", () => {
  clearInterval(urlCheckInterval);
  observer.disconnect();
});
