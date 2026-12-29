# NET English social previews

Local commit fb7f5fe5 on feature/phase14-social-cards. The two approved 1200 × 630 JPEGs in assets/social are used by _includes/net-layout.njk for /exams/net/syllabus/ and /exams/net/english-pyqs/ only. The past papers preview falls back to the general card if the free paper count changes from four.

Production-style build, internal links and metadata checks passed. Both pages use matching Open Graph and Twitter images and alt text. The other 264 sitemap URLs retain the existing preview. No PR or deployment. After publication verify the live images and check shared links for cached previews.

Revision fdb38f44 restores the original template with the checklist and past paper illustrations. The left 700 pixels matched the original PNGs exactly before JPEG export. Rechecked the build, links and all 266 public previews.
