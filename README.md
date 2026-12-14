# Che-Yung Shen

Personal site: [stevenshen121200.github.io](https://stevenshen121200.github.io)

Static one-page site. No build step.

## Run locally

```bash
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## Update the site

- Edit the profile, experience and project summaries in `index.html`. Each project button's `data-project` matches a detail template's `id`.
- Edit `data/publications.js` in reverse chronological order. Use `selected: true` for the CV selection and `patent: true` for patents. Search covers the entire list.
- Replace `assets/Che-Yung-Shen-CV.pdf` with the public version of the CV. The web copy omits the personal phone number.
- The headshot is `assets/portrait.jpg`. The project covers in `assets/art/` are illustrations. The figures in `assets/work/` appear inside project details.
- Inter is served locally under the [SIL Open Font License](assets/fonts/Inter-LICENSE.txt).
