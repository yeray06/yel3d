// Con esto nace la tienda. Después manda lo que Eva guarde en su panel.
const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`

export const CATEGORIAS = [
  ['juguetes', 'Juguetes', 'Figuras y juegos de los que se quedan en la estantería.'],
  ['gaming', 'Gaming', 'Soportes para que el mando y los cascos tengan su sitio.'],
  ['colecciones', 'Colecciones', 'Baldas y vitrinas para lucir figuras y cartas.'],
  ['regalos', 'Regalos', 'Con su nombre, su fecha o lo que quieras decir.'],
  ['hogar', 'Hogar', 'Maceteros y orden para la mesa.'],
  ['fidget', 'Fidget', 'Para las manos que no paran quietas.'],
].map(([slug, nombre, frase], i) => ({ id: id(100 + i), slug, nombre, frase }))

const PARA_QUIEN = [
  ['coleccionistas', 'familia'], [], ['gamers'], ['gamers', 'oficina'], ['coleccionistas', 'gamers'], ['coleccionistas'],
  ['pareja', 'familia'], ['pareja', 'familia', 'casa-nueva'], ['casa-nueva', 'oficina'], ['casa-nueva', 'oficina'], ['oficina'], ['oficina'],
]
const TODOS = ['Rosa', 'Lila', 'Menta', 'Amarillo', 'Azul', 'Blanco']
export const PRODUCTOS = [
  ['Figura articulada astronauta', 0, 1899, 'astronauta', 'Mueve los brazos y las piernas y se queda en la postura que le pongas. Queda igual de bien en una estantería que al lado del ordenador.', { destacado: true }],
  ['Torre de aros apilables', 0, 1299, 'torre-apilamiento', 'Aros de distinto tamaño para ordenar de mayor a menor.', {}],
  ['Soporte para mando PS5 y Xbox', 1, 999, 'soporte-mando', 'Sujeta el mando de pie, con una base ancha que no se vuelca.', { destacado: true }],
  ['Soporte para auriculares', 1, 1499, 'rack-auriculares', 'Con relieve de panal. Los cascos dejan de rodar por la mesa.', {}],
  ['Expositor de figuras, 3 baldas', 2, 2299, 'expositor-funko', 'Tres baldas para que cada figura tenga su sitio a la vista. Las figuras no van incluidas.', {}],
  ['Vitrina para cartas de colección', 2, 1699, '', 'Soporte escalonado para tener tus mejores cartas de pie y a la vista. Las cartas no van incluidas.', {}],
  ['Cajita corazón personalizada', 3, 1199, 'cajita-corazon', 'Caja con tapa y lazo. Le ponemos el nombre o la fecha que nos digas.', { destacado: true, texto: true }],
  ['Marco de fotos con relieve', 3, 1399, '', 'Marco con tu mensaje en relieve, para una foto que merezca estar a la vista.', { texto: true }],
  ['Macetero geométrico', 4, 899, 'macetero-geometrico', 'De facetas, para suculentas y plantas pequeñas.', { destacado: true }],
  ['Organizador de escritorio', 4, 1599, '', 'Un hueco para los bolis, otro para los clips y otro para las notas.', {}],
  ['Spinner de tres aspas', 5, 799, 'spinner', 'Gira mucho rato y sin ruido. Puede llevar cada aspa de un color.', { destacado: true }],
  ['Pop-it', 5, 599, '', 'Burbujas que se hunden y vuelven a salir. Engancha.', {}],
].map(([nombre, cat, precio, foto, descripcion, mas], i) => ({
  id: id(200 + i), nombre, categoria_id: id(100 + cat), precio, descripcion, desde: false, destacado: false, texto: false,
  slug: nombre.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
  fotos: foto ? [`/fotos/${foto}.webp`] : [], colores: TODOS, medidas: '', material: '', enlace: '', boton: '', visible: true, agotado: false, etiqueta: '', para: PARA_QUIEN[i], ...mas,
}))

export const AJUSTES = {
  whatsapp: '34647893973', correo: 'impresiones.yel3d@gmail.com',
  instagram: 'https://www.instagram.com/impresiones.yel3d', tiktok: 'https://www.tiktok.com/@yel3d', facebook: 'https://www.facebook.com/share/1EE1cpjG7h/',
  enlace: '', aviso: '', plazo: 'Entrega en 3 a 5 días',
  sobre: 'Soy Eva. YEL3D empezó por la ilusión de convertir ideas en cosas que se pueden tocar y regalar. Diseño, imprimo y reviso cada pieza a mano, y elegimos juntos el color y el acabado.',
  cifras: 'Más de 500 piezas entregadas, más de 50 modelos propios y un 4,9 de valoración media.',
  opiniones: '', titular: '', nif: '', domicilio: '',
  emojis: '⭐💜💛💗🌸✨🎁🧸🎮🪴🚀', envio: '', resenas: [],
  campana: { titulo: 'San Valentín se acerca', texto: 'Una cajita corazón con su nombre, en su color favorito. Pídela con tiempo: cada una se imprime cuando la encargas.', boton: 'Ver la cajita', enlace: '/producto/cajita-corazon-personalizada', hasta: '2027-02-14' },
  colores: [['Rosa', '#ffb3c6'], ['Lila', '#c8b4ff'], ['Menta', '#98e8d8'], ['Amarillo', '#ffd97d'], ['Azul', '#a8d8f0'], ['Blanco', '#f7f4ef']].map(([n, c]) => ({ n, c })),
}
