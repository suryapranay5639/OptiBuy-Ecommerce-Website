import React, { useState, useEffect } from 'react';
import { SearchBar } from './components/SearchBar';
import { ProductCard } from './components/ProductCard';
import { ProductComparison } from './components/ProductComparison';
import { RecommendedProducts } from './components/RecommendedProducts';
import { AuthModal } from './components/AuthModal';
import { UserMenu } from './components/UserMenu';
import { AdminPanel } from './components/AdminPanel';
import { geminiService, ProductData, hasValidGeminiConfig } from './lib/gemini';
import { databaseService } from './lib/database';
import { supabase, hasValidSupabaseConfig } from './lib/supabase';
import { Search, ShoppingCart, TrendingUp, Shield, Sparkles, BarChart3 } from 'lucide-react';

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [currentTab, setCurrentTab] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [products, setProducts] = useState<ProductData[]>([]);
  const [categories] = useState([
    { name: 'Electronics', slug: 'electronics' },
    { name: 'Home & Kitchen', slug: 'home-kitchen' },
    { name: 'Fashion', slug: 'fashion' },
    { name: 'Books', slug: 'books' },
    { name: 'Sports', slug: 'sports' },
    { name: 'Beauty', slug: 'beauty' }
  ]);
  const [loading, setLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<ProductData[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [comparisonProducts, setComparisonProducts] = useState<ProductData[]>([]);
  const [showComparison, setShowComparison] = useState(false);
  const [recommendations, setRecommendations] = useState<ProductData[]>([]);
  const [viewedProducts, setViewedProducts] = useState<string[]>([]);
  const [apiStatus, setApiStatus] = useState<'checking' | 'available' | 'unavailable'>('checking');
  const [user, setUser] = useState<any>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [showAdminPanel, setShowAdminPanel] = useState(false);

  useEffect(() => {
    checkAuthStatus();
    initializeApp();
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      loadCategoryProducts();
    } else if (!isSearching) {
      loadHomeProducts();
    }
  }, [selectedCategory, isSearching]);

  useEffect(() => {
    if (viewedProducts.length > 0) {
      loadRecommendations();
    }
  }, [viewedProducts]);

  const checkAuthStatus = async () => {
    if (!supabase) {
      setAuthLoading(false);
      return;
    }

    try {
      const { data: { session } } = await supabase.auth.getSession();
      setUser(session?.user || null);

      // Listen for auth changes
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        (event, session) => {
          setUser(session?.user || null);
        }
      );

      return () => subscription.unsubscribe();
    } catch (error) {
      console.error('Auth error:', error);
    } finally {
      setAuthLoading(false);
    }
  };

  const initializeApp = async () => {
    setLoading(true);
    
    // Check API status
    if (hasValidGeminiConfig()) {
      setApiStatus('available');
      console.log('✅ Gemini API configured - Fetching REAL product data from the internet');
    } else {
      setApiStatus('unavailable');
      console.log('⚠️ Gemini API not configured - Using mock data');
    }
    
    await loadHomeProducts();
    setLoading(false);
  };

  const loadHomeProducts = async () => {
    try {
      console.log('🔍 Loading real products from the internet...');
      
      // Try to load from database first
      let homeProducts: ProductData[] = [];
      if (hasValidSupabaseConfig()) {
        homeProducts = await databaseService.getProducts(undefined, 8);
      }
      
      // If no database products, fall back to Gemini/mock data
      if (homeProducts.length === 0) {
        homeProducts = await geminiService.generateProducts('electronics', 8);
      }
      
      console.log('✅ Loaded products:', homeProducts.length);
      setProducts(homeProducts);
    } catch (error) {
      console.error('Error loading home products:', error);
    }
  };

  const loadCategoryProducts = async () => {
    if (!selectedCategory) return;
    
    setLoading(true);
    try {
      console.log(`🔍 Loading real ${selectedCategory} products from the internet...`);
      
      // Try to load from database first
      let categoryProducts: ProductData[] = [];
      if (hasValidSupabaseConfig()) {
        categoryProducts = await databaseService.getProducts(selectedCategory, 8);
      }
      
      // If no database products, fall back to Gemini/mock data
      if (categoryProducts.length === 0) {
        categoryProducts = await geminiService.generateProducts(selectedCategory, 8);
      }
      
      console.log('✅ Loaded category products:', categoryProducts.length);
      setProducts(categoryProducts);
    } catch (error) {
      console.error('Error loading category products:', error);
    }
    setLoading(false);
  };

  const loadRecommendations = async () => {
    try {
      const recs = await geminiService.getRecommendations(
        viewedProducts[viewedProducts.length - 1],
        viewedProducts
      );
      setRecommendations(recs);
    } catch (error) {
      console.error('Error loading recommendations:', error);
    }
  };

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    setIsSearching(!!query.trim());
    
    if (!query.trim()) {
      setSearchResults([]);
      await loadHomeProducts();
      return;
    }

    console.log(`🔍 Searching for real products: "${query}"`);
    setLoading(true);
    try {
      // Try to search in database first
      let results: ProductData[] = [];
      if (hasValidSupabaseConfig()) {
        results = await databaseService.searchProducts(query, 15);
      }
      
      // If no database results, fall back to Gemini/mock data
      if (results.length === 0) {
        results = await geminiService.searchProducts(query, 15);
      }
      
      console.log('✅ Search results found:', results.length);
      setSearchResults(results);
    } catch (error) {
      console.error('Error searching products:', error);
      setSearchResults([]);
    }
    setLoading(false);
  };

  const handleAddToComparison = (product: ProductData) => {
    if (comparisonProducts.length >= 4) {
      alert('You can compare up to 4 products at a time');
      return;
    }
    
    if (!comparisonProducts.find(p => p.id === product.id)) {
      setComparisonProducts([...comparisonProducts, product]);
      
      // Track viewed products for recommendations
      if (!viewedProducts.includes(product.id)) {
        setViewedProducts(prev => [...prev.slice(-9), product.id]);
      }
    }
  };

  const handleRemoveFromComparison = (productId: string) => {
    setComparisonProducts(comparisonProducts.filter(p => p.id !== productId));
  };

  const Logo = () => (
    <div className="flex items-center gap-2 cursor-pointer group" onClick={() => {
      setCurrentTab('home');
      setSearchQuery('');
      setIsSearching(false);
      setSelectedCategory(null);
      loadHomeProducts();
    }}>
      <div className="relative">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg p-2 transform group-hover:rotate-12 transition-transform">
          <ShoppingCart className="h-6 w-6 text-white" />
        </div>
        <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full animate-pulse" />
      </div>
      <div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
          Optibuy
        </h1>
        <span className="text-xs text-gray-500">Smart Shopping, Better Savings</span>
      </div>
    </div>
  );

  const renderContent = () => {
    if (isSearching) {
      return (
        <div className="py-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-gray-900">
              Search Results for "{searchQuery}" ({searchResults.length} found)
            </h2>
            {hasValidGeminiConfig() && (
              <div className="flex items-center gap-2 text-sm text-green-600">
                <Sparkles className="h-4 w-4" />
                <span>Real Deals from Internet</span>
              </div>
            )}
          </div>
          
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
          ) : searchResults.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {searchResults.map((product) => (
                <ProductCard 
                  key={product.id} 
                  product={product}
                  onAddToComparison={handleAddToComparison}
                  isInComparison={comparisonProducts.some(p => p.id === product.id)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg">No products found matching "{searchQuery}"</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setIsSearching(false);
                  loadHomeProducts();
                }}
                className="mt-4 text-indigo-600 hover:text-indigo-800 font-medium"
              >
                Clear Search
              </button>
            </div>
          )}
        </div>
      );
    }

    switch (currentTab) {
      case 'trending':
        return (
          <div className="py-12">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Trending Products</h2>
              {hasValidGeminiConfig() && (
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <Sparkles className="h-4 w-4" />
                  <span>AI-Curated</span>
                </div>
              )}
            </div>
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.slice(0, 12).map((product) => (
                  <ProductCard 
                    key={product.id} 
                    product={product}
                    onAddToComparison={handleAddToComparison}
                    isInComparison={comparisonProducts.some(p => p.id === product.id)}
                  />
                ))}
              </div>
            )}
          </div>
        );
      case 'deals':
        return (
          <div className="py-12">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-3xl font-bold text-gray-900">Today's Best Deals</h2>
              {hasValidGeminiConfig() && (
                <div className="flex items-center gap-2 text-sm text-green-600">
                  <Sparkles className="h-4 w-4" />
                  <span>AI-Powered Deals</span>
                </div>
              )}
            </div>
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products
                  .filter((p) => p.originalPrice && p.originalPrice > p.price)
                  .slice(0, 16)
                  .map((product) => (
                    <ProductCard 
                      key={product.id} 
                      product={product}
                      onAddToComparison={handleAddToComparison}
                      isInComparison={comparisonProducts.some(p => p.id === product.id)}
                    />
                  ))
                }
              </div>
            )}
          </div>
        );
      case 'how-it-works':
        return (
          <div className="py-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">How Optibuy Works</h2>
            <div className="max-w-4xl mx-auto">
              <div className="grid gap-8">
                <div className="bg-white p-8 rounded-xl shadow-sm">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="bg-indigo-100 p-3 rounded-full">
                      <Search className="h-6 w-6 text-indigo-600" />
                    </div>
                    <h3 className="text-xl font-semibold">1. AI-Powered Search</h3>
                  </div>
                  <p className="text-gray-600">Our Gemini AI understands your search intent and finds the most relevant products across multiple categories and price ranges.</p>
                </div>

                <div className="bg-white p-8 rounded-xl shadow-sm">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="bg-indigo-100 p-3 rounded-full">
                      <TrendingUp className="h-6 w-6 text-indigo-600" />
                    </div>
                    <h3 className="text-xl font-semibold">2. Smart Comparison</h3>
                  </div>
                  <p className="text-gray-600">Compare up to 4 products side-by-side with detailed specifications, pros & cons, and real-time pricing from multiple retailers.</p>
                </div>

                <div className="bg-white p-8 rounded-xl shadow-sm">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="bg-indigo-100 p-3 rounded-full">
                      <Sparkles className="h-6 w-6 text-indigo-600" />
                    </div>
                    <h3 className="text-xl font-semibold">3. Personalized Recommendations</h3>
                  </div>
                  <p className="text-gray-600">Get AI-powered product recommendations based on your browsing history and preferences.</p>
                </div>

                <div className="bg-white p-8 rounded-xl shadow-sm">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="bg-indigo-100 p-3 rounded-full">
                      <Shield className="h-6 w-6 text-indigo-600" />
                    </div>
                    <h3 className="text-xl font-semibold">4. Secure Shopping</h3>
                  </div>
                  <p className="text-gray-600">Shop with confidence through verified retailers with the best prices and fastest delivery options.</p>
                </div>
              </div>

              <div className="mt-12 bg-indigo-50 p-8 rounded-xl">
                <h4 className="text-lg font-semibold mb-4">Powered by Google Gemini AI</h4>
                <ul className="space-y-3 text-gray-600">
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                    Real-time product data and pricing analysis
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                    Semantic search understanding for better results
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-indigo-600 rounded-full"></div>
                    Intelligent product recommendations and comparisons
                  </li>
                </ul>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <>
            {/* Featured Categories */}
            <div className="mb-12">
              <h3 className="text-2xl font-semibold text-gray-900 mb-6">Popular Categories</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {categories.map((category) => (
                  <button
                    key={category.slug}
                    onClick={() => {
                      setSelectedCategory(category.slug);
                      setIsSearching(false);
                      setSearchQuery('');
                    }}
                    className={`p-4 rounded-lg shadow-sm transition-all ${
                      selectedCategory === category.slug
                        ? 'bg-indigo-600 text-white'
                        : 'bg-white hover:bg-indigo-50'
                    }`}
                  >
                    {category.name}
                  </button>
                ))}
                {selectedCategory && (
                  <button
                    onClick={() => {
                      setSelectedCategory(null);
                      loadHomeProducts();
                    }}
                    className="p-4 rounded-lg shadow-sm bg-gray-100 hover:bg-gray-200 transition-all"
                  >
                    Show All
                  </button>
                )}
              </div>
            </div>

            {/* Products Grid */}
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((product) => (
                  <ProductCard 
                    key={product.id} 
                    product={product}
                    onAddToComparison={handleAddToComparison}
                    isInComparison={comparisonProducts.some(p => p.id === product.id)}
                  />
                ))}
              </div>
            )}

            {/* Recommendations */}
            {recommendations.length > 0 && (
              <RecommendedProducts 
                products={recommendations}
                title="Recommended for You"
                onAddToComparison={handleAddToComparison}
                comparisonProducts={comparisonProducts}
              />
            )}
          </>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Logo />
            
            {/* Comparison Counter */}
            {comparisonProducts.length > 0 && (
              <button
                onClick={() => setShowComparison(true)}
                className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <BarChart3 className="h-4 w-4" />
                Compare ({comparisonProducts.length})
              </button>
            )}
            
            <nav className="hidden md:flex items-center gap-6">
              <button 
                onClick={() => {
                  setCurrentTab('trending');
                  setIsSearching(false);
                  setSearchQuery('');
                  setSelectedCategory(null);
                }} 
                className={`text-gray-600 hover:text-indigo-600 transition-colors ${currentTab === 'trending' ? 'text-indigo-600 font-semibold' : ''}`}
              >
                Trending
              </button>
              <button 
                onClick={() => {
                  setCurrentTab('deals');
                  setIsSearching(false);
                  setSearchQuery('');
                  setSelectedCategory(null);
                }} 
                className={`text-gray-600 hover:text-indigo-600 transition-colors ${currentTab === 'deals' ? 'text-indigo-600 font-semibold' : ''}`}
              >
                Today's Deals
              </button>
              <button 
                onClick={() => {
                  setCurrentTab('how-it-works');
                  setIsSearching(false);
                  setSearchQuery('');
                  setSelectedCategory(null);
                }} 
                className={`text-gray-600 hover:text-indigo-600 transition-colors ${currentTab === 'how-it-works' ? 'text-indigo-600 font-semibold' : ''}`}
              >
                How It Works
              </button>
              
              {/* Auth Section - Moved to navigation */}
              <div className="flex items-center gap-4 ml-4">
                {authLoading ? (
                  <div className="w-8 h-8 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
                ) : user ? (
                  <UserMenu user={user} onSignOut={() => setUser(null)} />
                ) : (
                  <button
                    onClick={() => setShowAuthModal(true)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
                  >
                    Sign In
                  </button>
                )}
                
                {/* Admin Panel Button - Only show for authenticated users */}
                {user && (
                  <button
                    onClick={() => setShowAdminPanel(true)}
                    className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    Admin
                  </button>
                )}
              </div>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      {currentTab === 'home' && !selectedCategory && !isSearching && (
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 py-20">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h2 className="text-5xl font-bold text-white mb-6">
              Smart at ease, Shop at Optibuy
            </h2>
            <p className="text-indigo-100 mb-8 max-w-2xl mx-auto text-lg">
              Find, compare, and buy real products from the internet with AI-powered search and price comparison
            </p>
            <SearchBar onSearch={handleSearch} initialValue={searchQuery} />
            
            {/* Trust Indicators */}
            <div className="mt-12 grid grid-cols-1 md:grid-cols-4 gap-8 max-w-5xl mx-auto">
              <div className="flex items-center justify-center gap-3 text-white">
                <Sparkles className="h-6 w-6" />
                <span>Real Product Search</span>
              </div>
              <div className="flex items-center justify-center gap-3 text-white">
                <BarChart3 className="h-6 w-6" />
                <span>Price Comparisons</span>
              </div>
              <div className="flex items-center justify-center gap-3 text-white">
                <TrendingUp className="h-6 w-6" />
                <span>Live Pricing</span>
              </div>
              <div className="flex items-center justify-center gap-3 text-white">
                <Shield className="h-6 w-6" />
                <span>Real Retailer Links</span>
              </div>
            </div>
            
            {apiStatus === 'unavailable' && (
              <div className="mt-8 bg-yellow-100 text-yellow-800 p-4 rounded-lg max-w-2xl mx-auto">
                <p className="text-sm">
                  <strong>Demo Mode:</strong> Using mock data. Configure API keys for real product data.
                </p>
              </div>
            )}
            
            {apiStatus === 'available' && (
              <div className="mt-8 bg-green-100 text-green-800 p-4 rounded-lg max-w-2xl mx-auto">
                <p className="text-sm">
                  <strong>Live Mode:</strong> Real product data from AI-powered search
                </p>
              </div>
            )}
            
            
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-12">
        {renderContent()}
      </main>

      {/* Product Comparison Modal */}
      {showComparison && (
        <ProductComparison
          products={comparisonProducts}
          onClose={() => setShowComparison(false)}
          onRemoveProduct={handleRemoveFromComparison}
        />
      )}

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onAuthSuccess={() => {
          console.log('Authentication successful');
        }}
      />

      {/* Admin Panel */}
      <AdminPanel
        isOpen={showAdminPanel}
        onClose={() => setShowAdminPanel(false)}
        user={user}
      />

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-lg p-2">
                  <ShoppingCart className="h-6 w-6 text-white" />
                </div>
                <span className="font-bold text-xl">Optibuy</span>
              </div>
              <p className="text-gray-400">AI-powered smart shopping platform</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Features</h4>
              <ul className="space-y-2 text-gray-400">
                <li>AI-Powered Search</li>
                <li>Smart Comparisons</li>
                <li>Price Tracking</li>
                <li>Personalized Recommendations</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Categories</h4>
              <ul className="space-y-2 text-gray-400">
                {categories.slice(0, 5).map(category => (
                  <li key={category.slug}>
                    <button
                      onClick={() => {
                        setSelectedCategory(category.slug);
                        setCurrentTab('home');
                        setIsSearching(false);
                        setSearchQuery('');
                      }}
                      className="hover:text-white transition-colors"
                    >
                      {category.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Powered By</h4>
              <ul className="space-y-2 text-gray-400">
                <li>Google Gemini AI</li>
                <li>Real-time Data</li>
                <li>Machine Learning</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>© 2025 Optibuy. Powered by Google Gemini AI.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;