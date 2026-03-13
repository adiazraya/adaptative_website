// Banner Rendering Definition ---------------------------------------------------------------
function cardRenderer(attributes) {
    console.log('Rendering Personalization');
      console.log(attributes);
      if (attributes!=null && attributes!=undefined) {
          console.log('Rendering Personalization element');
          //var banner = document.querySelector('#post-381266 > div > div > div > div.et_pb_section.et_pb_section_5.ma-hero-home-sec.et_section_regular > div > div.et_pb_column.et_pb_column_2_5.et_pb_column_5.ma-hero-home-right-aligned.two-modules.et_pb_css_mix_blend_mode_passthrough.et-last-child');
          var banner = document.querySelector('#planes-fibra-movil > div > div > div > div > div:nth-child(1)');
          //#packages-section > div > div > div:nth-child(1)
          if (banner!=null && banner != undefined) {
              console.log('Banner found');
              var div = document.createElement('div');
              div.innerHTML = `<div class="et_pb_module et_pb_cta_0 modulo-hero-right ma_cta_large_red et_pb_promo  et_pb_text_align_left et_pb_bg_layout_dark" style="background-image: url('${attributes.BackgroundImageUrl}');">
                  <div class="et_pb_promo_description">
                      <div>
                          <p>
                              <span class="ma-hero-home-cta-text-1">${attributes.Header}<br></span><br>
                              <span class="ma-hero-home-cta-text-2-white">${attributes.Subheader}</span>
                          </p>
                      </div>
                  </div>
                  <div class="et_pb_button_wrapper">
                      <a class="et_pb_button et_pb_promo_button" href="${attributes.CallToActionUrl}">${attributes.CallToActionText}</a>
                  </div>
              </div>`;
              div.innerHTML = `<div class="plan-card">
                                  <div class="plan-card-image">
                                      <img src="${attributes.image}" alt="Tarifa Fibra 600Mb y Móvil">
                                  </div>
                                  <div class="plan-banner" style="background-color: var(--plan-banner-blue);">Agentforce sugiere</div>
                                  <div class="plan-card-content">
                                      <h4>Fibra 600Mb + Móvil 35GB + TV</h4>
                                      <p class="plan-description">${attributes.text}</p>
                                      <div class="plan-features">
                                          <div class="feature-item">
                                              <span class="feature-text"><span class="checkmark">✓</span> Fibra</span>
                                              <span class="price">600 Mb</span>
                                          </div>
                                          <div class="feature-item">
                                              <span class="feature-text"><span class="checkmark">✓</span> Móvil 5G+</span>
                                              <span class="price">35 GB</span>
                                          </div>
                                          <div class="feature-item">
                                              <span class="feature-text"><span class="checkmark">✓</span> TV</span>
                                              <span class="price">Incluida</span>
                                          </div>
                                          <div class="feature-item">
                                              <span class="feature-text"><span class="checkmark">✓</span> Precio Final</span>
                                              <span class="price">38 €/mes</span>
                                          </div>
                                      </div>
                                      <a href="${attributes.action}" class="btn-plan">Contratar</a>
                                      <a href="detalle-fibra-600-movil-35.html" class="plan-secondary-link">Ver detalles del plan &gt;</a>
                                  </div>
                              </div>`;
              banner.innerHTML = div.innerHTML;
              banner.background-image
              console.log('Content Replaced');
          }
          else {
              console.error('Nothing to render');
          }
      }
      else {
        console.log('¡¡¡¡¡¡¡¡¡ ERROR !!!!!!!!!!!!!!');
      }
  }
  
  function heroBannerRenderer(attributes) {
    console.log(attributes);
    if (attributes!=null && attributes!=undefined) {
      console.log('Rendering Personalization element');
      //var banner = document.querySelector('#post-381266 > div > div > div > div.et_pb_section.et_pb_section_5.ma-hero-home-sec.et_section_regular > div > div.et_pb_column.et_pb_column_2_5.et_pb_column_5.ma-hero-home-right-aligned.two-modules.et_pb_css_mix_blend_mode_passthrough.et-last-child');
      var banner = document.querySelector("body > main > section.hero-banner");
      if (banner!=null && banner != undefined) {
        var div = document.createElement('div');
        div.innerHTML = 
        `<div class="container">
            <div class="hero-banner-content-box">
                <h1>${attributes.header}</h1>
                <p>${attributes.text}</p> 
                <a href="${attributes.action}" class="btn-hero">Descubre nuestras ofertas</a> 
            </div>
        </div>`;
        banner.innerHTML = div.innerHTML;
        banner.style.backgroundImage = `url('${attributes.image}')`;
        console.log('Content Replaced');
      }
      else {
              console.error('Nothing to render');
      }
    }
    else {
      console.log('¡¡¡¡¡¡¡¡¡ ERROR !!!!!!!!!!!!!!');
    }
  }
  
  //version con los paths actualizados 3
  
  SalesforceInteractions.init({
    cookieDomain: 'arturoaliaga.github.io',
    consents: new Promise(resolve => {
      const { OptIn, OptOut } = SalesforceInteractions.ConsentStatus;
      const purpose = SalesforceInteractions.ConsentPurpose.Tracking;
      const provider = 'Test Provider';
      // Resolver con OptIn para propósitos de prueba
      resolve({ [purpose]: { [provider]: OptIn } });
    }),
    dataspace: 'default'
  }).then(() => {
    // Establecer nivel de log para desarrollo
    // SalesforceInteractions.log.level = 'debug';
  
    const { 
      cashDom,
      listener, 
      resolvers,
      sendEvent,
      util,
      CartInteractionName,
      CatalogObjectInteractionName,
      OrderInteractionName,
    } = SalesforceInteractions;
  
    // Variables globales
    const global = {
      // Configuraciones globales si son necesarias
    };
  
    // Función para obtener el ID de producto desde la URL
    const getProductIdFromPath = () => {
      const path = window.location.pathname;
      console.log('Current path:', path);
      
      if (path === '/telefonica-web-demo/fibra-movil.html') return 'fibra-mobil';
      if (path === '/telefonica-web-demo/smart-home.html') return 'smart-home';
      if (path === '/telefonica-web-demo/television.html') return 'television';
      
      // Fallback: extraer nombre del archivo sin extensión
      const fileName = path.split('/').pop();
      if (fileName && fileName.includes('.html')) {
        return fileName.replace('.html', '');
      }
      
      return '';
    };
  
    const pages = [
      // Página de producto fibra-movil
      {
        name: 'fibra-movil Product Page',
        isMatch: () => {
          const isMatch = window.location.pathname === '/telefonica-web-demo/fibra-movil.html';
          console.log('Checking fibra-movil page match:', isMatch);
          return isMatch;
        },
        // Capturar el evento de vista de producto cuando se abre la página
        interaction: {
          name: CatalogObjectInteractionName.ViewCatalogObject,
          catalogObject: {
            type: 'Product',
            id: 'fibra-movil'
          }
        },
        // Render of Personalizations
        onActionEvent: (event) => {
          if (event.interaction!=null && event.interaction!=undefined) {
              //if (event.interaction.name == "Homepage") {
                  console.log('Asking Personalization');
                  SalesforceInteractions.Personalization.fetch(["TelefonicaPerso"]).then(personalizationResponse => {
                      console.log(personalizationResponse);
                      cardRenderer(personalizationResponse.personalizations[0].attributes);
                  });
              //}    
          }
          return event;
        },
        listeners: [
          // Seguimiento de clics en botones de la página de fibra-movil
          listener("click", ".btn, .button, [type='submit'], .btn-hero-fibra-movil", () => {
            console.log('Button clicked on fibra-movil page');
            SalesforceInteractions.sendEvent({
              interaction: {
                name: "View fibra-movil Plans",
                catalogObject: {
                  type: 'Product',
                  id: 'fibra-movil'
                }
              }
            });
          }),
          
          // Seguimiento de formularios si existen
          listener("submit", "form", () => {
            console.log('Form submitted on fibra-movil page');
            SalesforceInteractions.sendEvent({
              interaction: {
                name: "fibra-movil Product Form Submit",
                catalogObject: {
                  type: 'Product',
                  id: 'fibra-movil'
                }
              }
            });
          })
        ]
      },
      
      // Página de producto television
      {
        name: 'television Product Page',
        isMatch: () => {
          const isMatch = window.location.pathname === '/telefonica-web-demo/television.html';
          console.log('Checking television page match:', isMatch);
          return isMatch;
        },
        // Capturar el evento de vista de producto cuando se abre la página
        interaction: {
          name: CatalogObjectInteractionName.ViewCatalogObject,
          catalogObject: {
            type: 'Product',
            id: 'television'
          }
        },
        listeners: [
          // Seguimiento de clics en botones de la página de television
          listener("click", ".btn, .button, [type='submit']", () => {
            console.log('Button clicked on television page');
            SalesforceInteractions.sendEvent({
              interaction: {
                name: "television Product Interaction",
                catalogObject: {
                  type: 'Product',
                  id: 'television'
                }
              }
            });
          }),
          
          // Seguimiento de formularios si existen
          listener("submit", "form", () => {
            console.log('Form submitted on television page');
            SalesforceInteractions.sendEvent({
              interaction: {
                name: "television Product Form Submit",
                catalogObject: {
                  type: 'Product',
                  id: 'television'
                }
              }
            });
          })
        ]
      },
      // Página de producto MI smart-home
      {
        name: 'smart-home Product Page',
        isMatch: () => {
          const isMatch = window.location.pathname === '/telefonica-web-demo/smart-home.html';
          console.log('Checking Mi smart-home page match:', isMatch);
          return isMatch;
        },
        interaction: {
          name: CatalogObjectInteractionName.ViewCatalogObject,
          catalogObject: {
            type: 'Product',
            id: 'smart-home' // ID de producto específico
          }
        },
        listeners: [
          listener("click", ".btn, .button, [type='submit'], .btn-hero-product", () => {
            console.log('Button clicked on Mi smart-home page');
            SalesforceInteractions.sendEvent({
              interaction: {
                name: "smart-home Sign Up",
                catalogObject: {
                  type: 'Product',
                  id: 'smart-home'
                }
              }
            });
          }),
          listener("submit", "form", () => {
            console.log('Form submitted on Mi smart-home page');
            SalesforceInteractions.sendEvent({
              interaction: {
                name: "Mi smart-home Product Form Submit",
                catalogObject: {
                  type: 'Product',
                  id: 'smart-home'
                }
              }
            });
          })
        ]
      },
      // Página de inicio
      {
        name: 'Home Page',
        isMatch: () => {
          const path = window.location.pathname;
          const isMatch = path === '/' || path === '/telefonica-web-demo/index.html' || path === '';
          console.log('Checking Home page match:', isMatch);
          return isMatch;
        },
        interaction: {
          name: "Home Page View"
        },
        // Render of Personalizations
        onActionEvent: (event) => {
          console.log('onActionEvent ' + event);
          if (event.interaction!=null && event.interaction!=undefined) {
              //if (event.interaction.name == "Homepage") {
                  console.log('Asking Home Personalization');
                  SalesforceInteractions.Personalization.fetch(["HeroBanner"]).then(personalizationResponse => {
                      console.log(personalizationResponse);
                      heroBannerRenderer(personalizationResponse.personalizations[0].attributes);
                  });
              //}    
          }
          return event;
        },
        listeners: [
          // Seguimiento de navegación a productos desde la home
          listener("click", "body > header > div > nav > ul > li:nth-child(1) > a", () => {
            console.log('Navigate to fibra-movil from Home');
            SalesforceInteractions.sendEvent({
              interaction: {
                name: "Navigate to fibra-movil Product"
              }
            });
          }),
          
          listener("click", "body > header > div > nav > ul > li:nth-child(2) > a", () => {
            console.log('Navigate to television from Home');
            SalesforceInteractions.sendEvent({
              interaction: {
                name: "Navigate to television Product"
              }
            });
          }),
  
          listener("click", "body > header > div > nav > ul > li:nth-child(3) > a", () => {
            console.log('Navigate to television from Home');
            SalesforceInteractions.sendEvent({
              interaction: {
                name: "Navigate to television Product"
              }
            });
          }),
          // Seguimiento general de clics en la home
          listener("click", ".btn, .button", () => {
            console.log('Button clicked on Home page');
            SalesforceInteractions.sendEvent({
              interaction: {
                name: "Home Page Interaction"
              }
            });
          })
        ]
      }
    ];
  
    // Configuración predeterminada para páginas no coincidentes
    const pageTypeDefault = {
      name: 'default',
      interaction: {
        name: "Default Page View"
      },
      listeners: [
        // Listener genérico para páginas no definidas
        listener("click", ".btn, .button", () => {
          console.log('Button clicked on default page');
          SalesforceInteractions.sendEvent({
            interaction: {
              name: "Generic Page Interaction"
            }
          });
        })
      ]
    };
    
    // Inicializar sitemap
    SalesforceInteractions.initSitemap({
      global,
      pageTypeDefault,
      pageTypes: pages
    });
    
    console.log('telefonica-web-demo Sitemap v1.0 Initialized for domain:', window.location.hostname);
    console.log('Current page:', window.location.pathname);
  });
  
  // Establecer nivel de logging para debug
  console.log('Setting logging level...');
  // SalesforceInteractions.setLoggingLevel(5);
  
  // Configurar consentimientos para pruebas
  SalesforceInteractions.updateConsents({ 
    purpose: SalesforceInteractions.ConsentPurpose.Tracking, 
    provider: "TestProvider", 
    status: SalesforceInteractions.ConsentStatus.OptIn 
  });
  
  // Evento personalizado para mapear al DMO específico
  SalesforceInteractions.listener('sfmc:ready', () => {
    console.log('Salesforce Interactions ready - setting up custom event mapping');
    
    // Mapeo específico para eventos de vista de catálogo al DMO
    SalesforceInteractions.sendEvent({
      interaction: {
        name: "System Ready"
      },
      // Aquí se mapearían los datos al objeto específico si es necesario
      customAttributes: {
        "catalog_id__c": getProductIdFromPath() || 'unknown'
      }
    });
  });