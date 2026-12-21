# Zillow-style property website — GitHub Pages preparation

This is the original Bolt React + TypeScript + Vite project, prepared for GitHub Pages. The existing customer pages, account flows, Admin dashboard, and customer/Admin chat have been retained rather than rewritten in plain HTML.

## Local setup

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env` and enter the Supabase project URL and anon/publishable key.
3. Run `npm ci`.
4. Run `npm run dev` to preview locally.
5. Run `npm run build` for a production build in `dist/`.

Never commit `.env`, a Supabase service-role key, or other private credentials. The browser anon/publishable key is visible in the built site; security must be enforced by Supabase Row Level Security policies.

## Admin property photo uploads

The Listing Editor now supports selecting multiple image files from a phone or computer, previewing them, and removing photos from a listing. It uses the Supabase Storage bucket named `property-images`.

Before using uploads, apply `supabase/migrations/20261221030000_property_image_storage.sql` in the Supabase SQL Editor. It creates a public-read bucket with an 8 MB per-file limit and restricts upload/update/delete operations to authenticated admins via the existing `public.is_admin()` function.

Removing a photo from the editor first removes it from the pending listing changes. Its Storage object is deleted only after the listing save succeeds, so cancelling an edit does not break the previously saved listing. External image URLs are only removed from the listing, not deleted from their external host.

## GitHub Pages deployment

The workflow in `.github/workflows/deploy.yml` builds and deploys the `main` branch. In the GitHub repository, add these Actions repository secrets:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Then set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**. Add the custom domain later under **Settings → Pages → Custom domain**, after the domain is ready and DNS is configured.

The build creates `dist/404.html` from the app entry page to support React Router deep links on GitHub Pages.

## Validation note

The source and deployment configuration have been prepared, but a production build still needs to be run in an environment where npm dependencies can be installed. Dependency installation could not be completed in the preparation environment, so this archive should not yet be described as build-certified.
