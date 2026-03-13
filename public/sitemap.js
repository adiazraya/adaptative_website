// ─────────────────────────────────────────────
// 1. RENDER FUNCTION — card injection logic
// ─────────────────────────────────────────────
function renderPlanesCard(response, selector) {
    console.log("[SF Personalization] renderPlanesCard called", { selector, hasResponse: !!response });
    var cashDom = SalesforceInteractions.cashDom;
    var container = cashDom(selector);
  
    if (!container.length) {
      console.warn("[SF Personalization] Selector not found:", selector);
      return;
    }
    console.log("[SF Personalization] Container found, length:", container.length);
  
    var experience = response?.campaign?.experiences?.[0];
    if (!experience) {
      console.warn("[SF Personalization] No experience returned.", { response: response ? "present" : "null" });
      return;
    }
    console.log("[SF Personalization] Experience resolved", { experienceId: experience.id || "n/a" });
  
    var data = experience.data || {};
    console.log("[SF Personalization] Card data", { title: data.title, hasImage: !!data.imageUrl, hasCta: !!data.ctaUrl });
  
    var cardHtml = `
      <div class="sf-personalization-card">
        <img src="${data.imageUrl || ''}" alt="" />
        <div class="sf-personalization-card__body">
          <h3>${data.title || ''}</h3>
          <p>${data.description || ''}</p>
          <a href="${data.ctaUrl || '#'}">
            ${data.ctaLabel || 'Ver más'}
          </a>
        </div>
      </div>
    `;
  
    container.prepend(cardHtml);
    console.log("[SF Personalization] Card injected successfully into", selector);
  }
  
  
  // ─────────────────────────────────────────────
  // 2. SITEMAP CONFIGURATION
  // ─────────────────────────────────────────────
  var PLANES_CARD_SELECTOR =
    "#planes-fibra-movil > div > div > div > div > div:nth-child(1)";
  
  var PLANES_CARD_ZONE = "planes_fibra_movil_card_zone";
  
  
  // ─────────────────────────────────────────────
  // 3. SALESFORCE INTERACTIONS INIT
  // ─────────────────────────────────────────────
  console.log("[SF Personalization] Initializing SalesforceInteractions…");
  function initSitemap() {
    if (!window.SalesforceInteractions) {
      console.warn("[SF Personalization] SDK not ready, retrying...");
      setTimeout(initSitemap, 100);
      return;
    }
    console.log("[SF Personalization] SDK ready, initializing...");
    SalesforceInteractions.init({
        instanceUrl: 'https://storm-a3bbf320cc2069.my.salesforce.com',
        cookieDomain: 'webcustomisedbyagentforce-6d6d06c187e1.herokuapp.com',
        consents: [
          {
            provider: "Custom Provider",
            purpose: "Personalization",
            status: SalesforceInteractions.ConsentStatus.OptIn,
          },
        ],
      }).then(() => {
        console.log("[SF Personalization] Init complete, setting config (zone:", PLANES_CARD_ZONE + ")");
        SalesforceInteractions.setConfig([
          {
            global: {
              contentZones: [
                {
                  name: PLANES_CARD_ZONE,
                  selector: PLANES_CARD_SELECTOR,
                },
              ],
            },
      
            pageTypeDefault: {
              name: "default",
            },
      
            pageTypes: [
              {
                name: "planes_fibra_movil",
                action: "Planes Fibra Movil Page",
                isMatch: () => {
                  var byPath = window.location.pathname.includes("fibra");
                  var byHash = window.location.hash.includes("planes-fibra-movil");
                  var bySelector = document.querySelector("#planes-fibra-movil") !== null;
                  var matched = byPath || byHash || bySelector;
                  console.log("[SF Personalization] isMatch planes_fibra_movil", {
                    pathname: window.location.pathname,
                    hash: window.location.hash,
                    byPath,
                    byHash,
                    bySelector,
                    matched,
                  });
                  return matched;
                },
                interaction: {
                  name: "View Planes Fibra Movil",
                },
                contentZones: [
                  {
                    name: PLANES_CARD_ZONE,
                    selector: PLANES_CARD_SELECTOR,
                    onRender: (response) => {
                      console.log("[SF Personalization] onRender fired for", PLANES_CARD_ZONE);
                      renderPlanesCard(response, PLANES_CARD_SELECTOR);
                    },
                  },
                ],
              },
            ],
          },
        ]);
        console.log("[SF Personalization] Config set complete.");
      }).catch(function (err) {
        console.error("[SF Personalization] Init failed", err);
      });// your SalesforceInteractions.init(...) call here
  }
  
  initSitemap();


