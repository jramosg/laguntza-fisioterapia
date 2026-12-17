# Local SEO publishing handoff

This file contains the approved source data for the listings and review work
that must be completed in third-party accounts. Do not create duplicate
profiles; first claim or update an existing profile.

## Canonical business information

| Field | Value |
| --- | --- |
| Business name | Laguntza Fisioterapia |
| Primary category | Fisioterapia / clínica de fisioterapia |
| Address | Zubitxo Plaza, 3, Bajo 2, 20130 Urnieta, Gipuzkoa, España |
| Google Business Profile telephone | +34 688 734 113 |
| Alternate telephone | +34 943 036 070 |
| WhatsApp | +34 688 734 113 |
| Website | https://laguntzafisioterapia.com/es/ |
| Appointment page | https://laguntzafisioterapia.com/es/contact/ |
| Email | info@laguntzafisioterapia.com |
| Maps URL | https://maps.app.goo.gl/ct7ZQvDpocAY3V5ZA |

Verify the address pin, professional registration number, opening hours, and
accessibility attributes with the business owner before publishing. The site
currently lists these hours: Monday and Wednesday 08:00–13:30 and
19:30–21:30; Tuesday and Thursday 08:00–13:30; Friday 15:00–21:30.

## Spanish business description

Laguntza Fisioterapia es un centro de fisioterapia en Urnieta, Gipuzkoa.
Ofrecemos una atención personalizada basada en una valoración individual,
con fisioterapia, terapia manual, rehabilitación y ejercicio terapéutico.
Atendemos con cita previa en Zubitxo Plaza, cerca de Donostia, Hernani y
Andoain.

## Publishing checklist

1. Claim and verify the Google Business Profile, then set the exact canonical
   name, category, address, main telephone, website, appointment link, hours,
   and map pin above.
2. Add current exterior, interior, practitioner, and treatment-room photos.
   Use descriptive filenames and captions; replace outdated photos rather than
   duplicating them.
3. Claim or update the equivalent profiles in Bing Places and Apple Business
   Connect. Reuse the canonical information exactly.
4. Check the official local business directory and the professional college
   directory for any existing entry. Correct inconsistencies rather than
   submitting duplicate listings.
5. Create a simple listing log with the profile URL, owner, verification
   status, date updated, and next review date. Recheck all listings every
   quarter and whenever contact details or hours change.

## Review workflow

After an appointment, invite patients to leave an honest review using the
Google Business Profile review link. Do not offer incentives, write reviews on
behalf of patients, gate feedback, or request reviews only from satisfied
patients. Reply to reviews promptly without disclosing patient information.

Suggested Spanish message:

> Gracias por confiar en Laguntza Fisioterapia. Si quieres compartir tu
> experiencia, puedes dejar una reseña honesta en Google. Tu opinión ayuda a
> otras personas de Urnieta y Gipuzkoa a encontrarnos.

## Quarterly review refresh

Every quarter (and whenever Google Business Profile or directory URLs change),
review `src/config/reviews.ts` so the curated excerpts and entity links stay
aligned with live public profiles:

1. Check recent public reviews on Google Business Profile and confirm that each
   curated excerpt in `src/config/reviews.ts` still reflects real, un-gated
   patient feedback in Basque (`eu`) and Spanish (`es`).
2. Keep patient privacy intact: display only first name and last initial, town,
   and general treatment context — never full surnames or sensitive clinical
   details.
3. Update `googleWriteReviewUrl` with the direct Google Business Profile
   `g.page/r/.../review` link once copied from the GBP dashboard, and optionally
   set `verifiedCountLabel` if displaying a verified count.
4. Append newly claimed and verified directory URLs (such as Bing Places or
   Apple Business Connect) to `businessSameAs` in `src/config/reviews.ts` so
   `StructuredData.astro` emits them automatically.
5. Update `lastReviewedDate` in `src/config/reviews.ts` and run `pnpm check`,
   `pnpm test`, and `pnpm build` before deploying.

