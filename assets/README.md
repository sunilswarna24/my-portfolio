# assets/

## Adding Your Wallpaper Background

1. Save your background image as **`wallpaper.jpg`** in this folder.
2. **Recommended spec: 16:9 landscape — 1920×1080px minimum, 2560×1440px ideal (retina)**
3. Keep file size under **500KB** — compress at 85% quality using [squoosh.app](https://squoosh.app) or similar.
4. The image will be fixed (parallax-effect) behind the hero section as you scroll.

**What looks great as a wallpaper:**
- Abstract textures (carbon fiber, brushed metal, circuit boards)
- Dark cityscape or architecture photography
- Your workspace / lab desk photo
- A gradient-rich landscape (mountains, sky at dusk)

**Avoid:**
- Very bright or white images (text becomes unreadable even with the overlay)
- Busy/cluttered images where the gradient overlay won't help enough
- Portrait-orientation photos (they crop awkwardly at 16:9)

---

## Adding Institution Logos

Save these two files in this folder:

| File | Institution | Where to get it |
|---|---|---|
| `uw-logo.png` | University of Washington | [UW Brand Assets](https://www.washington.edu/brand/graphic-elements/primary-mark/) — download the white-on-purple version |
| `iitbhu-logo.png` | IIT (BHU) Varanasi | [IIT BHU website](https://www.iitbhu.ac.in) → right-click the header logo → Save Image |

**Recommended:** PNG with transparent background, square crop ~200×200px.

If either file is missing, the logo box will automatically show a colored text fallback (purple "UW" / maroon "BHU") — so the site always looks clean regardless.

---

## Adding Your Photo

1. Save your headshot as **`photo.jpg`** in this folder.
2. Recommended: portrait orientation (3:4 ratio), minimum 800×1067px, high quality.
3. The site automatically shows your photo in the hero section.
   If the file is missing or fails to load, a stylish monogram placeholder ("S") is shown instead.

**Good photo tips for a recruiter-facing portfolio:**
- Professional or semi-professional photo (clear background or blurred background)
- Well-lit, sharp focus on your face
- Neutral or dark clothing works well against the light site background
- Crop to show head + shoulders

## Other Assets (optional)

You can also add:
- `resume.pdf` — link to it from the About section by adding this button in `index.html`:
  ```html
  <a href="assets/resume.pdf" target="_blank" class="btn btn-outline">Download Resume</a>
  ```
- Project screenshots as `project-1.jpg`, `project-2.jpg` etc. if you want to add images to project cards.
