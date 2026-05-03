import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SEO = ({ 
  title, 
  description, 
  keywords, 
  image, 
  type = 'website', 
  noindex = false 
}) => {
  const location = useLocation();
  const baseUrl = 'https://lohitoys-one.vercel.app'; // Fixed for Vercel
  const currentUrl = baseUrl + location.pathname;
  
  const siteName = 'Lohi Toys';
  const defaultTitle = 'Lohi Toys – Buy Kids Toys Online at Best Price';
  const defaultDesc = 'Shop the best kids toys online at Lohi Toys. Discover fun, safe, and affordable toys for children of all ages with fast delivery.';
  const defaultKeywords = 'kids toys, LED lamps, silicone night lamps, educational toys, cute gifts, Lohi Toys, toys for children';

  const fullTitle = title ? `${title} | ${siteName}` : defaultTitle;
  const fullDesc = description || defaultDesc;
  const fullKeywords = keywords ? `${keywords}, ${defaultKeywords}` : defaultKeywords;
  
  const ogTitle = title ? fullTitle : 'Lohi Toys – Buy Kids Toys Online';
  const ogDesc = description ? fullDesc : 'Lohi Toys is your premium toy store for kids. Explore fun, safe, and educational toys for all ages.';
  const ogImage = image || `${baseUrl}/og-image.png`;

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

    // 4. Update OpenGraph (Facebook/WhatsApp)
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
  }, [fullTitle, fullDesc, fullKeywords, currentUrl, type, ogImage, noindex]);

  return null;
};

export default SEO;
