# 🥁 Beat Maker

A modern beat-making application built with Next.js. Create your own drum patterns by selecting beats for kick drum, snare, hi-hat, and cymbal.

## Features

- **16-step sequencer** for each drum sound
- **4 drum types**: Kick, Snare, Hi-Hat, and Cymbal
- **Real-time playback** with visual feedback
- **Adjustable tempo** (60-180 BPM)
- **Play, Pause, Stop, and Clear** controls
- **Save and Load patterns** with Supabase integration
- **Beautiful, modern UI** with glassmorphism design
- **Programmatically generated sounds** using Web Audio API

## Getting Started

1. Install dependencies:
```bash
npm install
```

2. Set up Supabase:
   - Create a new project at [supabase.com](https://supabase.com)
   - Go to your project settings → API
   - Copy your Project URL and anon/public key
   - Create a `.env.local` file in the root directory:
     ```
     NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
     NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
     ```
   - Go to SQL Editor in your Supabase dashboard
   - Run the SQL from `supabase-setup.sql` to create the database table

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## How to Use

1. Click on the grid cells to toggle beats on/off for each drum sound
2. Click the **Play** button to start playback
3. Adjust the tempo slider to change the speed (BPM)
4. Use **Stop** to pause and reset to the beginning
5. Use **Clear** to remove all beats
6. Click **Save** to save your pattern with a custom name
7. Click **Load** to view and load previously saved patterns
8. Delete saved patterns from the Load dialog

## Technology Stack

- **Next.js 14** - React framework
- **TypeScript** - Type safety
- **Supabase** - Database for saving/loading patterns
- **Web Audio API** - Sound generation
- **CSS Modules** - Styled components

Enjoy making beats! 🎵

