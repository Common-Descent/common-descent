export const looks: Record<
  string,
  { image: string; alt: string; type: string; styling: string; textile: { src: string; alt: string; href: string } }
> = {
  'madras-night-rugby': {
    image: '/editorial/madras.webp',
    textile: {
      src: '/editorial/loom.webp',
      alt: 'A wooden shuttle resting on a loom of rust and indigo checks',
      href: '/story#woven',
    },
    alt: 'The Madras rugby beside a green car on the seafront',
    type: 'Heavyweight Rugby Shirt',
    styling:
      'Leave the cream collar open and the straight hem untucked. Wide ecru trousers pick up the collar and let the two Madras checks stand out against the navy.',
  },
  'indigo-repair-overshirt': {
    image: '/editorial/indigo.webp',
    textile: { src: '/editorial/blue.webp', alt: 'Indigo cloth drying in the courtyard sun', href: '/story#dyed' },
    alt: 'Indigo patchwork against a carved blue doorway',
    type: 'Patchwork Denim Overshirt',
    styling:
      'Wear the overshirt open over a white T-shirt with stone trousers. For a closer fit, button it over a thin layer and compare the finished chest with a shirt you already wear.',
  },
}
