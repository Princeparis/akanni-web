export type GalleryImage = {
  src: string
  title: string
  alt: string
  width: number
  height: number
  generated?: boolean
}
export const galleryImages: GalleryImage[] = [
  {
    src: '/assets/generated/alloy.webp',
    title: 'Alloy / Generated editorial study',
    alt: 'Generated editorial portrait of an adult Black woman with close-cropped hair and an architectural silver pleated collar against sage grey.',
    width: 1086,
    height: 1448,
    generated: true,
  },
  {
    src: '/assets/generated/ember.webp',
    title: 'Ember / Generated editorial study',
    alt: 'Generated editorial portrait of an adult woman wearing a sculptural red woven headpiece and a charcoal high-neck coat against warm ivory.',
    width: 1086,
    height: 1448,
    generated: true,
  },
  {
    src: '/assets/generated/nocturne.webp',
    title: 'Nocturne / Generated editorial study',
    alt: 'Generated editorial portrait of an adult East Asian model in chrome wraparound eyewear and a black architectural collar, lit in cobalt blue.',
    width: 1086,
    height: 1448,
    generated: true,
  },
  ...[
    ['Gilded profile', 'A closely shaven figure in profile wearing a high metallic collar.'],
    ['Between red slats', 'A direct gaze seen through the gap between two glossy red bars.'],
    ['Floral veil', 'A figure under a gauzy veil, with orange flowers across the chest.'],
    ['Stone sky', 'A pale portrait in a white head covering against an overcast sky.'],
    ['After dark', 'A face tilted into an overhead light, framed by black clothing.'],
    ['Red hand', 'A bright red glove covers one eye beside a sweep of red hair.'],
    ['Colour against black', 'A red-haired figure in a vivid coat with an oversized black collar.'],
    ['Liquid chrome', 'One eye and part of a face visible inside distorted reflective chrome.'],
    ['The pale line', 'A centered portrait framed by a black hood and a narrow white line.'],
    ['Side light', 'A white-hooded figure turning into soft green-grey light.'],
    ['Orange brocade', 'A blonde bob and orange patterned collar in warm sunlight.'],
    ['Blue hour', 'A dimly lit face against deep blue shadows.'],
    ['Gold shoulder', 'A turned shoulder in a reflective gold-textured garment.'],
    ['Rain hood', 'A close portrait with blue eyes under a grey rain hood.'],
    ['Black silhouette', 'A dark, veiled silhouette standing on an open plain.'],
  ].map(([title, alt], index) => ({
    src: `/assets/img${index + 1}.jpeg`,
    title,
    alt,
    width: [904, 904, 900, 904, 904, 960, 904, 801, 904, 904, 900, 904, 904, 904, 904][index],
    height: 1200,
  })),
  {
    src: '/assets/generated/afterimage.jpg',
    title: 'Afterimage / Generated editorial study',
    alt: 'A floating fold of cream paper lit along one edge by a red-orange beam.',
    width: 864,
    height: 1080,
    generated: true,
  },
]
