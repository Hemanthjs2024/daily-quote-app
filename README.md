# Daily Quote Mobile App

A beautiful, feature-rich mobile quote application built with React Native (Expo) and Supabase.

## Features

- 📱 **Cross-Platform**: Works on iOS, Android, and Web
- 🎨 **Beautiful UI**: Modern, premium design with dynamic themes
- 💾 **Collections**: Create custom collections to organize your favorite quotes
- 🔍 **Smart Search**: Search quotes by text or author name
- 📊 **Browse by Category**: Explore quotes by Motivation, Love, Success, Wisdom, and more
- ❤️ **Favorites**: Save quotes to your favorites
- 🎯 **Quote of the Day**: Daily rotating quote with notifications
- 🌓 **Theme Support**: Light, Dark, Ocean, and Sunset themes
- 📝 **Font Customization**: Adjustable font sizes (Small, Medium, Large)
- 📤 **Share**: Share quotes as beautiful images or text
- 🔔 **Notifications**: Daily quote notifications with customizable time
- 🏠 **Android Widget**: Home screen widget showing Quote of the Day
- 👤 **User Authentication**: Secure login/signup with Supabase

## Setup Instructions

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- A Supabase account

### 1. Clone the Repository

```bash
git clone <repository-url>
cd daily-quote-mobile
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Supabase Configuration

#### Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for the database to be provisioned

#### Set Up Database Tables

Run the following SQL in Supabase SQL Editor:

```sql
-- Create quotes table
CREATE TABLE quotes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  text TEXT NOT NULL,
  author TEXT NOT NULL,
  category TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create collections table
CREATE TABLE collections (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create collection_items table
CREATE TABLE collection_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  collection_id UUID REFERENCES collections(id) ON DELETE CASCADE,
  quote_id UUID REFERENCES quotes(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(collection_id, quote_id)
);

-- Enable Row Level Security
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_items ENABLE ROW LEVEL SECURITY;

-- Policies for collections
CREATE POLICY "Users can view their own collections"
  ON collections FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create collections"
  ON collections FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own collections"
  ON collections FOR DELETE
  USING (auth.uid() = user_id);

-- Policies for collection_items
CREATE POLICY "Users can view items in their collections"
  ON collection_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM collections
      WHERE collections.id = collection_items.collection_id
      AND collections.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can add items to their collections"
  ON collection_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM collections
      WHERE collections.id = collection_items.collection_id
      AND collections.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete items from their collections"
  ON collection_items FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM collections
      WHERE collections.id = collection_items.collection_id
      AND collections.user_id = auth.uid()
    )
  );

-- Make quotes publicly readable
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can view quotes"
  ON quotes FOR SELECT
  USING (true);
```

#### Configure Authentication

1. In Supabase Dashboard, go to **Authentication → Settings**
2. For development, you can **disable email confirmations**:
   - Go to **Email Auth**
   - Uncheck "Enable email confirmations"
   - This allows immediate login after signup

#### Get API Credentials

1. In Supabase Dashboard, go to **Settings → API**
2. Copy your `Project URL` and `anon/public` key

### 4. Environment Variables

Create a `.env` file in the project root:

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 5. Run the App

```bash
# Start Expo development server
npx expo start

# For web
npx expo start --web

# For Android
npx expo start --android

# For iOS
npx expo start --ios
```

## AI Coding Approach & Workflow

This project was built using an AI-assisted development workflow, leveraging multiple AI tools for different aspects of development:

### Development Process

1. **Planning & Architecture**
   - Used ChatGPT for high-level planning and feature breakdown
   - Defined component structure and data flow
   - Planned Supabase schema and authentication strategy

2. **Implementation**
   - **Claude AI** was particularly useful for:
     - Reasoning about Supabase authentication and session persistence
     - Complex state management patterns
     - Database query optimization
     - Security and Row Level Security (RLS) policies
   
   - **Antigravity** was used directly inside the code editor to:
     - Refactor React Native components
     - Improve code readability and structure
     - Fix bugs and issues faster
     - Implement responsive web layouts
     - Debug Supabase integration issues

3. **Iteration & Refinement**
   - Iterative development with AI assistance for debugging
   - UI/UX improvements based on AI suggestions
   - Performance optimization and best practices

### AI Tools Used

- **ChatGPT**: High-level planning, feature breakdown, documentation
- **Claude AI**: Complex reasoning, authentication, database schema, state management
- **Antigravity**: In-editor code refactoring, bug fixes, implementation

## Design

The app features a modern, premium design inspired by contemporary mobile applications:

- **Color Themes**: Multiple carefully crafted themes (Light, Dark, Ocean, Sunset)
- **Typography**: Clean, readable fonts with customizable sizes
- **Animations**: Smooth transitions and micro-interactions
- **Responsive**: Adapts beautifully to different screen sizes

*Note: Design mockups/wireframes were created during the planning phase. Link to Figma/Stitch designs would go here if available.*

## Known Limitations & Incomplete Features

### Current Limitations

1. **Email Verification**: Email confirmation can be disabled in Supabase for easier development, but should be enabled for production
2. **Web Browser Compatibility**: 
   - Image download works best in modern browsers (Chrome, Firefox, Edge)
   - Some features may have limited support in older browsers
3. **Android Widget**: Requires building APK to test on device

### Incomplete/Future Features

1. **Social Features**
   - Quote commenting and discussion
   - User profiles and following
   - Social sharing with quote attribution

2. **Advanced Search**
   - Full-text search indexing
   - Search filters (by date, category, etc.)
   - Search history

3. **Offline Mode**
   - Local caching of favorite quotes
   - Offline-first architecture

4. **Analytics**
   - User engagement tracking
   - Popular quotes dashboard
   - Reading habits insights

5. **Premium Features**
   - Custom theme creation
   - Quote submission by users
   - Advanced widget customization

## Project Structure

```
daily-quote-mobile/
├── src/
│   ├── components/        # Reusable UI components
│   ├── screens/          # Screen components
│   ├── navigation/       # Navigation setup
│   ├── context/          # React Context providers
│   ├── lib/              # Supabase client, notifications
│   ├── utils/            # Utility functions
│   ├── constants/        # Theme, strings, constants
│   └── widgets/          # Android widget components
├── assets/               # Images, fonts, icons
├── .env                  # Environment variables (not in git)
└── package.json
```

## Troubleshooting

### Common Issues

**Can't login after registration**
- Check that email confirmations are disabled in Supabase (for development)
- Check browser console for authentication errors

**Quotes not showing in collections**
- Open browser console (F12) and check for Supabase errors
- Verify RLS policies are set up correctly
- Ensure user is authenticated

**Web share not working**
- Check browser compatibility
- Verify `html-to-image` package is installed: `npm install html-to-image`

## License

MIT License - feel free to use this project for learning and development.

## Acknowledgments

- Built with [Expo](https://expo.dev)
- Backend powered by [Supabase](https://supabase.com)
- Icons from [Lucide React Native](https://lucide.dev)
- AI assistance from ChatGPT, Claude AI, and Antigravity
