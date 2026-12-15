-- Chapter One product seed. Prices are PLACEHOLDERS: set real prices in
-- /admin/products (or here) before launch. Editorial content (copy, images,
-- materials, measurements) lives in src/content/products.ts, keyed by slug.

insert into public.products
  (slug, style_code, name, colorway, price_cents, status, launch_label, tags, featured, sort_order)
values
  ('madras-night-rugby', 'CD-R04', 'Madras Night Rugby', 'Midnight Madras',
   18500, 'waitlist', 'Coming soon',
   array['knit', 'rugby', 'madras', 'navy', 'pattern', 'french-terry', 'top'],
   true, 1),
  ('indigo-repair-overshirt', 'CD-M14', 'Indigo Repair Overshirt', 'Washed Indigo',
   26500, 'waitlist', 'Coming soon',
   array['woven', 'overshirt', 'denim', 'indigo', 'patchwork', 'repair', 'outerwear'],
   true, 2)
on conflict (slug) do nothing;
