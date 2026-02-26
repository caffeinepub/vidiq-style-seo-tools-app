# Specification

## Summary
**Goal:** Build TubeBoost SEO, a YouTube SEO toolkit inspired by VidIQ, with five tools for creators to analyze and improve their video performance.

**Planned changes:**
- Backend actor storing: keywords (name, search volume, competition), tag lists, competitor channels (name, URL), and trending topics (name, timestamp) — all persisted across upgrades
- **SEO Score Analyzer:** Input form for title, description, and tags; compute a 0–100 score from heuristics (title length, description length, keyword density, tag count); show score breakdown and actionable tips per weak area
- **Keyword Research & Tag Suggestions:** Seed keyword input generates 8–12 simulated related keywords with search volume and Low/Medium/High competition labels; save selected keywords to backend; display saved keywords list
- **Competitor Channel Tracker:** Add competitor channel name + URL; list all saved competitors with clickable links; delete entries; persisted in backend
- **Trending Topics Dashboard:** Pre-seeded trending topics with simulated trend scores and up/down/stable indicators; users can add custom topics persisted in backend
- **Best Time to Post panel:** Static 7×24 heatmap grid showing recommended upload times by day and hour with color-coded intensity highlighting peak windows and a legend
- Sidebar/top navigation to switch between all five tools without page reload; active tool highlighted
- Dark analytics dashboard theme: charcoal/navy background, vivid red and gold accents, modern sans-serif typography, card-based layout with subtle glows/gradients
- TubeBoost SEO logo displayed in the app header, served from `frontend/public/assets/generated`

**User-visible outcome:** Users can navigate between five SEO tools — analyze video SEO scores, research keywords, track competitors, monitor trending topics, and find the best upload times — all within a dark, modern dashboard interface.
