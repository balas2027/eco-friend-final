// Enhanced Popup script for EcoChoice extension with comprehensive features

class PopupManager {
  constructor() {
    this.loadingElement = document.getElementById("loading");
    this.noProductElement = document.getElementById("no-product");
    this.analysisResultElement = document.getElementById("analysis-result");
    this.refreshBtn = document.getElementById("refresh-btn");
    
    this.init();
  }

  init() {
    this.loadAnalysis();
    this.setupEventListeners();
  }

  setupEventListeners() {
    this.refreshBtn.addEventListener("click", () => {
      this.refreshAnalysis();
    });

    // Add keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.key === 'r' && e.ctrlKey) {
        e.preventDefault();
        this.refreshAnalysis();
      }
    });
  }

  async loadAnalysis() {
    try {
      // Check for recent analysis first
      const result = await this.getStoredAnalysis();
      const productDetails = await this.getStoredProductDetails();

      if (result && this.isRecentAnalysis(result.timestamp)) {
        this.displayAnalysis(result, productDetails);
      } else {
        // Try to get current tab and trigger new analysis
        await this.triggerNewAnalysis();
      }
    } catch (error) {
      console.error("Error loading analysis:", error);
      this.showNoProduct();
    }
  }

  async getStoredAnalysis() {
    return new Promise((resolve) => {
      chrome.storage.local.get(["lastAnalysis"], (data) => {
        resolve(data.lastAnalysis);
      });
    });
  }

  async getStoredProductDetails() {
    return new Promise((resolve) => {
      chrome.storage.local.get(["lastProductDetails"], (data) => {
        resolve(data.lastProductDetails);
      });
    });
  }

  async getCurrentTab() {
    return new Promise((resolve) => {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        resolve(tabs[0]);
      });
    });
  }

  isRecentAnalysis(timestamp) {
    // Consider analysis recent if it's within 10 minutes
    return timestamp && Date.now() - timestamp < 10 * 60 * 1000;
  }

  isProductPage(url) {
    return (
      url &&
      ((url.includes("amazon.") && url.includes("/dp/")) ||
        (url.includes("flipkart.com") && url.includes("/p/")))
    );
  }

  async triggerNewAnalysis() {
    try {
      const tab = await this.getCurrentTab();

      if (!this.isProductPage(tab.url)) {
        this.showNoProduct();
        return;
      }

      // Inject content script if needed and trigger analysis
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          files: ["content.js"],
        });
      } catch (injectionError) {
        console.log("Content script already injected or injection failed");
      }

      // Wait for content script to analyze
      setTimeout(async () => {
        const result = await this.getStoredAnalysis();
        const productDetails = await this.getStoredProductDetails();
        
        if (result) {
          this.displayAnalysis(result, productDetails);
        } else {
          this.showNoProduct();
        }
      }, 3000);
    } catch (error) {
      console.error("Error triggering new analysis:", error);
      this.showNoProduct();
    }
  }

  async refreshAnalysis() {
    this.showLoading();

    try {
      const tab = await this.getCurrentTab();

      if (!this.isProductPage(tab.url)) {
        this.showNoProduct();
        return;
      }

      // Clear old analysis
      await chrome.storage.local.remove(["lastAnalysis", "lastProductDetails"]);

      // Trigger fresh analysis
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          // Force re-analysis by creating new EnhancedProductExtractor
          if (
            window.location.pathname.includes("/dp/") ||
            window.location.pathname.includes("/p/")
          ) {
            new EnhancedProductExtractor();
          }
        },
      });

      // Wait for analysis to complete
      setTimeout(async () => {
        const result = await this.getStoredAnalysis();
        const productDetails = await this.getStoredProductDetails();
        
        if (result) {
          this.displayAnalysis(result, productDetails);
        } else {
          this.showNoProduct();
        }
      }, 4000);
    } catch (error) {
      console.error("Error refreshing analysis:", error);
      this.showNoProduct();
    }
  }

  showLoading() {
    this.loadingElement.style.display = "block";
    this.noProductElement.style.display = "none";
    this.analysisResultElement.style.display = "none";
  }

  showNoProduct() {
    this.loadingElement.style.display = "none";
    this.noProductElement.style.display = "block";
    this.analysisResultElement.style.display = "none";
  }

  displayAnalysis(result, productDetails = null) {
    this.loadingElement.style.display = "none";
    this.noProductElement.style.display = "none";
    this.analysisResultElement.style.display = "block";

    // Update product display section
    this.updateProductDisplay(result, productDetails);

    // Update status card
    this.updateStatusCard(result.analysis);

    // Update alternatives
    this.displayAlternatives(result.alternatives);

    // Show detailed analysis if available
    if (result.analysis.detailedAnalysis && result.analysis.aiPowered) {
      this.displayDetailedAnalysis(result.analysis.detailedAnalysis);
    }

    // Update timestamp
    const timestamp = document.getElementById("timestamp");
    if (timestamp) {
      timestamp.textContent = `Last analyzed: ${this.formatTimestamp(result.timestamp)}`;
    }
  }

  updateProductDisplay(result, productDetails) {
    // Product image
    const productImage = document.getElementById("product-image");
    if (result.productImage || (productDetails && productDetails.image)) {
      productImage.src = result.productImage || productDetails.image;
      productImage.style.display = "block";
      productImage.onerror = () => {
        productImage.style.display = "none";
      };
    } else {
      productImage.style.display = "none";
    }

    // Product title
    const productTitle = document.getElementById("product-title-display");
    productTitle.textContent = result.productTitle || "Unknown Product";

    // Product price
    const productPrice = document.getElementById("product-price-display");
    if (result.productPrice || (productDetails && productDetails.price)) {
      productPrice.textContent = result.productPrice || productDetails.price;
      productPrice.style.display = "inline-block";
    } else {
      productPrice.style.display = "none";
    }

    // Product brand
    const productBrand = document.getElementById("product-brand-display");
    if (result.productBrand || (productDetails && productDetails.brand)) {
      productBrand.textContent = result.productBrand || productDetails.brand;
      productBrand.style.display = "inline-block";
    } else {
      productBrand.style.display = "none";
    }

    // Product rating
    const productRating = document.getElementById("product-rating-display");
    if (result.productRating || (productDetails && productDetails.rating)) {
      const rating = result.productRating || productDetails.rating;
      const reviewCount = result.productReviewCount || (productDetails && productDetails.reviewCount);
      productRating.textContent = `★ ${rating}${reviewCount ? ` (${reviewCount})` : ''}`;
      productRating.style.display = "inline-block";
    } else {
      productRating.style.display = "none";
    }

    // Product category
    const productCategory = document.getElementById("product-category-display");
    if (result.category) {
      productCategory.textContent = result.category.replace('_', ' ');
      productCategory.style.display = "inline-block";
    } else {
      productCategory.style.display = "none";
    }
  }

  updateStatusCard(analysis) {
    const statusCard = document.getElementById("status-card");
    const ratingEmoji = document.getElementById("rating-emoji");
    const ratingText = document.getElementById("rating-text");
    const ratingDescription = document.getElementById("rating-description");
    const confidenceScore = document.getElementById("confidence-score");

    // Set status card class based on rating
    statusCard.className = "status-card";
    if (analysis.rating === "Eco-Friendly") {
      statusCard.classList.add("eco-friendly");
    } else if (analysis.rating === "Moderate") {
      statusCard.classList.add("moderate");
    } else {
      statusCard.classList.add("not-eco-friendly");
    }

    ratingEmoji.textContent = analysis.emoji;
    
    // Add AI badge if AI-powered
    ratingText.innerHTML = `${analysis.rating}${
      analysis.aiPowered ? ' <span class="ai-badge">AI</span>' : ""
    }`;
    
    ratingDescription.textContent = analysis.description;

    // Show confidence score if available
    if (analysis.confidence) {
      confidenceScore.textContent = `${analysis.confidence}% confidence`;
      confidenceScore.style.display = "block";
    } else {
      confidenceScore.style.display = "none";
    }
  }

  displayAlternatives(alternatives) {
    const alternativesList = document.getElementById("alternatives-list");
    alternativesList.innerHTML = "";

    if (!alternatives || alternatives.length === 0) {
      alternativesList.innerHTML = `
        <div style="text-align: center; color: #666; padding: 20px;">
          <div style="font-size: 24px; margin-bottom: 8px;">🔍</div>
          <p>No alternatives found</p>
          <small>Try refreshing or check similar categories</small>
        </div>
      `;
      return;
    }

    alternatives.forEach((alternative, index) => {
      const item = document.createElement("div");
      item.className = "alternative-item";
      
      const sustainabilityClass = this.getSustainabilityClass(alternative.sustainabilityImprovement);
      
      item.innerHTML = `
        <div class="alternative-header">
          <div class="alternative-name">${alternative.name}</div>
          <a href="${alternative.url}" target="_blank" class="alternative-link">View →</a>
        </div>
        
        <div class="alternative-details">
          ${alternative.benefit ? 
            `<div class="alternative-benefit">${alternative.benefit}</div>` : 
            ''
          }
          
          ${alternative.features && alternative.features.length > 0 ? 
            `<div class="alternative-features">
              ${alternative.features.slice(0, 3).map(feature => 
                `<span class="feature-tag">${feature}</span>`
              ).join('')}
            </div>` : 
            ''
          }
          
          <div class="alternative-meta">
            <span class="price-range">${alternative.priceRange || 'Price varies'}</span>
            ${alternative.sustainabilityImprovement ? 
              `<span class="sustainability-improvement ${sustainabilityClass}">
                ${alternative.sustainabilityImprovement} improvement
              </span>` : 
              ''
            }
          </div>
        </div>
      `;

      // Add click handler to open link
      item.addEventListener("click", (e) => {
        if (e.target.tagName !== "A") {
          chrome.tabs.create({ url: alternative.url });
        }
      });

      // Add keyboard navigation
      item.setAttribute('tabindex', '0');
      item.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          chrome.tabs.create({ url: alternative.url });
        }
      });

      alternativesList.appendChild(item);
    });
  }

  getSustainabilityClass(improvement) {
    if (!improvement) return 'improvement-medium';
    
    const level = improvement.toLowerCase();
    if (level.includes('high')) return 'improvement-high';
    if (level.includes('low')) return 'improvement-low';
    return 'improvement-medium';
  }

  displayDetailedAnalysis(detailedAnalysis) {
    const detailedSection = document.getElementById("detailed-analysis");
    const analysisContent = document.getElementById("analysis-content");

    if (!detailedAnalysis || !detailedAnalysis.environmental_impact) {
      detailedSection.style.display = "none";
      return;
    }

    detailedSection.style.display = "block";

    let content = "";

    // Environmental Impact Analysis
    if (detailedAnalysis.environmental_impact) {
      const impact = detailedAnalysis.environmental_impact;
      content += `
        <div class="analysis-section">
          <h4>🌍 Environmental Impact Assessment</h4>
          ${impact.materials ? `<p><strong>Materials:</strong> ${impact.materials}</p>` : ''}
          ${impact.manufacturing ? `<p><strong>Manufacturing:</strong> ${impact.manufacturing}</p>` : ''}
          ${impact.durability ? `<p><strong>Durability & Lifespan:</strong> ${impact.durability}</p>` : ''}
          ${impact.end_of_life ? `<p><strong>End of Life:</strong> ${impact.end_of_life}</p>` : ''}
          ${impact.carbon_footprint ? `<p><strong>Carbon Footprint:</strong> ${impact.carbon_footprint}</p>` : ''}
        </div>
      `;
    }

    // Sustainability Scores
    if (detailedAnalysis.sustainability_scores) {
      content += `
        <div class="analysis-section">
          <h4>📊 Sustainability Scores</h4>
          <div class="sustainability-scores">
            ${Object.entries(detailedAnalysis.sustainability_scores).map(([key, value]) => 
              `<div class="score-item">
                <div class="score-value">${value}/10</div>
                <div class="score-label">${key.replace('_', ' ').toUpperCase()}</div>
              </div>`
            ).join('')}
          </div>
        </div>
      `;
    }

    // Key Sustainability Factors
    if (detailedAnalysis.key_factors && detailedAnalysis.key_factors.length > 0) {
      content += `
        <div class="analysis-section">
          <h4>🔑 Key Sustainability Factors</h4>
          <ul class="key-factors">
            ${detailedAnalysis.key_factors.map((factor) => 
              `<li>${factor}</li>`
            ).join("")}
          </ul>
        </div>
      `;
    }

    // Certifications
    if (detailedAnalysis.certifications && detailedAnalysis.certifications.length > 0) {
      content += `
        <div class="analysis-section">
          <h4>🏆 Certifications & Standards</h4>
          <div class="alternative-features">
            ${detailedAnalysis.certifications.map(cert => 
              `<span class="feature-tag" style="background: #22c55e; color: white;">${cert}</span>`
            ).join('')}
          </div>
        </div>
      `;
    }

    // Green Highlights
    if (detailedAnalysis.green_highlights && detailedAnalysis.green_highlights.length > 0) {
      content += `
        <div class="analysis-section" style="border-left-color: #22c55e;">
          <h4>✅ Sustainability Highlights</h4>
          <ul class="key-factors">
            ${detailedAnalysis.green_highlights.map((highlight) => 
              `<li style="border-left-color: #22c55e;">${highlight}</li>`
            ).join("")}
          </ul>
        </div>
      `;
    }

    // Red Flags
    if (detailedAnalysis.red_flags && detailedAnalysis.red_flags.length > 0) {
      content += `
        <div class="analysis-section" style="border-left-color: #ef4444;">
          <h4>⚠️ Sustainability Concerns</h4>
          <ul class="key-factors">
            ${detailedAnalysis.red_flags.map((flag) => 
              `<li style="border-left-color: #ef4444;">${flag}</li>`
            ).join("")}
          </ul>
        </div>
      `;
    }

    // Improvement Suggestions
    if (detailedAnalysis.improvement_suggestions && detailedAnalysis.improvement_suggestions.length > 0) {
      content += `
        <div class="analysis-section">
          <h4>💡 Improvement Recommendations</h4>
          <ul class="key-factors">
            ${detailedAnalysis.improvement_suggestions.map((suggestion) => 
              `<li>${suggestion}</li>`
            ).join("")}
          </ul>
        </div>
      `;
    }

    analysisContent.innerHTML = content;
  }

  formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < 1) return "just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffMins < 1440) return `${Math.floor(diffMins / 60)}h ago`;
    
    // Same day
    if (date.toDateString() === now.toDateString()) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    
    return date.toLocaleDateString();
  }

  // Utility method to handle errors gracefully
  handleError(error, context) {
    console.error(`EcoChoice Error in ${context}:`, error);
    
    // Show user-friendly error message
    if (this.analysisResultElement) {
      const errorDiv = document.createElement('div');
      errorDiv.innerHTML = `
        <div style="text-align: center; padding: 20px; color: #666;">
          <div style="font-size: 32px; margin-bottom: 12px;">⚠️</div>
          <h3>Analysis Error</h3>
          <p>Unable to complete sustainability analysis.</p>
          <button class="refresh-btn" onclick="location.reload()">Try Again</button>
        </div>
      `;
      this.analysisResultElement.innerHTML = '';
      this.analysisResultElement.appendChild(errorDiv);
    }
  }
}

// Initialize popup manager when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  try {
    new PopupManager();
  } catch (error) {
    console.error("Failed to initialize PopupManager:", error);
    
    // Fallback initialization
    setTimeout(() => {
      try {
        new PopupManager();
      } catch (retryError) {
        console.error("Retry failed:", retryError);
      }
    }, 1000);
  }
});

// Handle extension icon click analytics and communication
if (chrome.runtime && chrome.runtime.onMessage) {
  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "popupOpened") {
      console.log("EcoChoice popup opened - tracking user engagement");
    }
    return true;
  });
}

// Handle popup close/unload cleanup
window.addEventListener('beforeunload', () => {
  console.log("EcoChoice popup closing");
});