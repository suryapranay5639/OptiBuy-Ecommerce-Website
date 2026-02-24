# Optibuy - AI-Powered Smart Shopping Platform

A modern e-commerce platform powered by Google Gemini AI and Supabase, featuring intelligent product search, comparison, and recommendations.

## Features

- 🤖 AI-powered product search using Google Gemini
- 🔍 Smart product comparison (up to 4 products)
- 📊 Real-time pricing from multiple retailers
- 👤 User authentication and profiles
- 🛒 Personalized recommendations
- 📱 Responsive design

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start development server:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   Navigate to `http://localhost:5173/`

## Configuration (Optional)

To enable full functionality, create a `.env.local` file in the project root:

```env
# Supabase Configuration (for user authentication)
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Gemini AI Configuration (for real product data)
VITE_GEMINI_API_KEY=your_gemini_api_key
```

### Without Configuration
The app works in **Demo Mode** with:
- Mock product data
- No user authentication
- All features functional for demonstration

### With Configuration
The app works in **Live Mode** with:
- Real product data from AI search
- User authentication and profiles
- Database storage

## Tech Stack

- **Frontend:** React 18, TypeScript, Tailwind CSS
- **Build Tool:** Vite
- **AI:** Google Gemini API
- **Database:** Supabase
- **Icons:** Lucide React

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Project Structure

```
src/
├── components/          # React components
├── lib/                # Services and utilities
│   ├── gemini.ts       # AI service
│   ├── supabase.ts     # Database client
│   └── database.ts     # Database operations
├── types/              # TypeScript definitions
└── App.tsx            # Main application
```

## Troubleshooting

### "Database error saving new user"
This error occurs when Supabase is not configured. The app will work in demo mode without authentication.

### "Authentication service not available"
Same as above - configure Supabase environment variables to enable user authentication.

## License

MIT License - feel free to use this project for learning and development.
