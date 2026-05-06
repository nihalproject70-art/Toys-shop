import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SEO = ({ 
  title, 
  description, 
  keywords, 
  image, 
  type = 'website', 
  noindex = false,
  schema = null // Added schema prop for JSON-LD
}) => {
  const location = useLocation();
  const baseUrl = 'https://lohitoys-one.vercel.app'; 
  const currentUrl = baseUrl + location.pathname;
  
  const siteName = 'Lohi Toys';
  const defaultTitle = 'Lohi Toys | Kids Toys Online India';
  const defaultDesc = 'Buy kids toys online at Lohi Toys. Safe, fun, and affordable toys with fast delivery across India.';
  const defaultKeywords = 'kids toys, toy shop, online toys india, baby toys, LED lamps, Lohi Toys';

  const fullTitle = title ? `${title} | ${siteName}` : defaultTitle;
  const fullDesc = description || defaultDesc;
  const fullKeywords = keywords ? `${keywords}, ${defaultKeywords}` : defaultKeywords;
  
  const ogTitle = title ? fullTitle : 'Lohi Toys – Buy Kids Toys Online';
  const ogDesc = description ? fullDesc : 'Lohi Toys is your premium toy store for kids. Explore fun, safe, and educational toys for all ages.';
  const ogImage = image || `${baseUrl}/seo-banner.png`;

  useEffect(() => {
    // 1. Update Document Title
    document.title = fullTitle;

    // 2. Helper to Update/Create Meta Tags
    const updateMeta = (name, content, property = false) => {
      if (!content) return;
      const attr = property ? 'property' : 'name';
      let tag = document.querySelector(`meta[${attr}="${name}"]`);
      
      if (tag) {
        tag.setAttribute('content', content);
      } else {
        tag = document.createElement('meta');
        tag.setAttribute(attr, name);
        tag.setAttribute('content', content);
        document.head.appendChild(tag);
      }
    };

    // 3. Update Standard Meta Tags
    updateMeta('description', fullDesc);
    updateMeta('keywords', fullKeywords);
    updateMeta('author', siteName);
    updateMeta('robots', noindex ? 'noindex, nofollow' : 'index, follow');

    // 4. Update OpenGraph
    updateMeta('og:site_name', siteName, true);
    updateMeta('og:title', ogTitle, true);
    updateMeta('og:description', ogDesc, true);
    updateMeta('og:url', currentUrl, true);
    updateMeta('og:type', type, true);
    updateMeta('og:image', ogImage, true);

    // 5. Update Twitter Tags
    updateMeta('twitter:card', 'summary_large_image');
    updateMeta('twitter:title', fullTitle);
    updateMeta('twitter:description', fullDesc);
    updateMeta('twitter:image', ogImage);

    // 6. Update Canonical Link
    let canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', currentUrl);
    } else {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      canonical.setAttribute('href', currentUrl);
      document.head.appendChild(canonical);
    }

    // 7. Update JSON-LD Schema
    let script = document.querySelector('script[type="application/ld+json"]');
    if (schema) {
      if (!script) {
        script = document.createElement('script');
        script.setAttribute('type', 'application/ld+json');
        document.head.appendChild(script);
      }
      script.text = JSON.stringify(schema);
    } else if (script) {
      // Remove schema if not provided for this page (optional, keep default organization schema)
      // For now, let's just clear it or we could provide a default organization schema
    }
  }, [fullTitle, fullDesc, fullKeywords, currentUrl, type, ogImage, noindex, schema]);

  return null;
};

export default SEO;
