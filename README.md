# Jay Velnath Full Ghar — Royal Floral Album

A trilingual (**English**, **हिन्दी**, **ગુજરાતી**) floral & decor gallery website built with **React (Vite)**, **Node.js + Express**, and **Supabase**.

## Features
- **Hero Double-Page Spread** featuring signature/most-sold creations
- **Category Gallery** with search, 6-per-page numbered pagination, and uncropped photo plates
- **3-Panel Product Modal** & **Fullscreen Lightbox** with touch swipe & `Esc` support
- **Saved List** (`localStorage`) & **Multi-Owner WhatsApp Inquiry** with Event Date & Area
- **Owner Portal (`/owner`)** with Passcode login, Add/Edit/Delete products, Bulk Category Updater, In-Shop QR Code, and Contact/Socials editor

## Local Setup
1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Copy `server/.env.example` to `server/.env` and fill in your `OWNER_PIN`, `SUPABASE_URL`, and `SUPABASE_SERVICE_ROLE_KEY`.
3. Run `supabase/schema.sql` and `supabase/seed.sql` in your Supabase SQL Editor.
4. Start backend & frontend:
   ```bash
   npm run dev:server
   npm run dev:client
   ```
