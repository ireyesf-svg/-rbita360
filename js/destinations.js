// Destinos icónicos precargados (coordenadas verificadas para Street View)
const DESTINATIONS = [
  {
    name: "Machu Picchu",
    country: "Perú",
    category: "maravillas",
    env: "montaña",
    lat: -13.1631412,
    lng: -72.5449629,
    heading: 180,
    pitch: 5,
    panoramaGradient: "linear-gradient(120deg, #0b241d 0%, #1d4d3e 35%, #2b5876 70%, #0b241d 100%)",
    history: "Ciudadela inca del siglo XV ubicada en lo alto de los Andes peruanos. Construida durante el reinado del emperador Pachacútec, es una obra maestra de la ingeniería en piedra seca que se integra en armonía con la montaña.",
    facts: [
      "Las piedras encajan tan exactamente sin mortero que ni siquiera una hoja de papel cabe entre ellas.",
      "Más del 60% de la construcción total está bajo tierra en forma de complejos sistemas de drenaje.",
      "El Intihuatana funcionaba como un reloj astronómico capaz de predecir con exactitud los solsticios."
    ]
  },
  {
    name: "Museo del Louvre",
    country: "Francia",
    category: "museos",
    env: "museo",
    lat: 48.8606111,
    lng: 2.337644,
    heading: 250,
    pitch: 10,
    panoramaGradient: "linear-gradient(120deg, #1b1726 0%, #3a2d4d 40%, #1f2d40 75%, #1b1726 100%)",
    history: "El museo de arte más visitado del mundo, inaugurado en 1793 en el antiguo palacio real de París. Su icónica pirámide de cristal fue diseñada por I. M. Pei en 1989 y alberga obras maestras como la Mona Lisa y la Venus de Milo.",
    facts: [
      "Tiene más de 380,000 objetos en su colección, de los cuales unos 35,000 están en exhibición.",
      "Si dedicaras 30 segundos a cada obra expuesta, tardarías aproximadamente 100 días seguidos en verlo todo.",
      "La pirámide de vidrio está formada por casi 700 paneles de cristal con forma de rombo y triángulo."
    ]
  },
  {
    name: "Islas Galápagos (Bahía Tortuga)",
    country: "Ecuador",
    category: "playas",
    env: "playa",
    lat: -0.7647,
    lng: -90.3414,
    heading: 90,
    pitch: 0,
    panoramaGradient: "linear-gradient(120deg, #062c43 0%, #054569 35%, #559cad 65%, #062c43 100%)",
    history: "Archipiélago volcánico en el océano Pacífico famoso por su biodiversidad única en el mundo. Sus especies inspiraron a Charles Darwin a formular la teoría de la evolución por selección natural tras su visita en 1835.",
    facts: [
      "Cerca del 80% de las aves terrestres y el 97% de los reptiles de las islas no existen en ningún otro lugar.",
      "Es el único lugar en el hemisferio norte donde habitan pingüinos en estado salvaje.",
      "Las tortugas gigantes pueden vivir más de 100 años y pesar más de 250 kilogramos."
    ]
  },
  {
    name: "Coliseo de Roma",
    country: "Italia",
    category: "historia",
    env: "ciudad",
    lat: 41.8902102,
    lng: 12.4922309,
    heading: 40,
    pitch: 12,
    panoramaGradient: "linear-gradient(120deg, #2b1d14 0%, #5c3c24 40%, #242f40 75%, #2b1d14 100%)",
    history: "El anfiteatro más grande jamás construido en el Imperio Romano, inaugurado en el año 80 d. C. por el emperador Tito. Durante siglos fue escenario de combates de gladiadores, espectáculos públicos y dramas mitológicos.",
    facts: [
      "Podía albergar entre 50,000 y 80,000 espectadores y evacuarse en menos de 15 minutos gracias a sus 80 entradas.",
      "Contaba con un enorme toldo retráctil llamado 'velarium' operado por marineros para dar sombra.",
      "En ocasiones especiales, el suelo se inundaba para recrear batallas navales conocidas como naumaquias."
    ]
  },
  {
    name: "Gran Pirámide de Giza",
    country: "Egipto",
    category: "historia",
    env: "montaña",
    lat: 29.9792345,
    lng: 31.1342019,
    heading: 210,
    pitch: 8,
    panoramaGradient: "linear-gradient(120deg, #33220f 0%, #7d562b 45%, #283645 75%, #33220f 100%)",
    history: "Construida hace más de 4,500 años como tumba para el faraón Keops, es la única de las Siete Maravillas del Mundo Antiguo que aún permanece en pie. Durante 3,800 años fue la estructura humana más alta del planeta.",
    facts: [
      "Está compuesta por aproximadamente 2.3 millones de bloques de piedra que pesan en promedio 2.5 toneladas cada uno.",
      "Sus cuatro lados están alineados con los puntos cardinales con un error menor a una décima de grado.",
      "Originalmente estaba recubierta de piedra caliza blanca pulida que brillaba intensamente bajo el sol."
    ]
  },
  {
    name: "Bora Bora",
    country: "Polinesia Francesa",
    category: "playas",
    env: "playa",
    lat: -16.5004126,
    lng: -151.7414904,
    heading: 120,
    pitch: 0,
    panoramaGradient: "linear-gradient(120deg, #003b46 0%, #07575b 40%, #66a5ad 70%, #003b46 100%)",
    history: "Una isla volcánica en el Pacífico Sur rodeada por una laguna turquesa y un arrecife de coral. Durante siglos fue conocida por sus navegantes polinesios y hoy es uno de los paraísos costeros más icónicos de la Tierra.",
    facts: [
      "El agua de su laguna es tan clara que en días soleados se pueden ver mantarrayas a más de 10 metros de profundidad.",
      "El volcán extinto Monte Otemanu se eleva 727 metros en el centro de la isla.",
      "Bora Bora no tiene serpientes ni insectos venenosos peligrosos para el ser humano."
    ]
  },
  {
    name: "Shibuya Crossing (Tokio)",
    country: "Japón",
    category: "maravillas",
    env: "ciudad",
    lat: 35.6595,
    lng: 139.7004,
    heading: 310,
    pitch: 5,
    panoramaGradient: "linear-gradient(120deg, #0c1229 0%, #2a1842 40%, #0a3c4a 75%, #0c1229 100%)",
    history: "El cruce peatonal más transitado del mundo, símbolo de la modernidad y energía vibrante de Tokio. Cuando todos los semáforos se ponen en rojo para los autos, miles de personas cruzan simultáneamente en todas direcciones.",
    facts: [
      "En horas pico pueden cruzar hasta 3,000 personas en un solo cambio de semáforo.",
      "Las pantallas gigantes de los edificios crean una de las escenografías urbanas más filmadas del cine.",
      "Frente a la estación se encuentra la famosa estatua de Hachiko, el perro fiel que esperó a su dueño durante 9 años."
    ]
  },
  {
    name: "Museo Británico",
    country: "Reino Unido",
    category: "museos",
    env: "museo",
    lat: 51.5194133,
    lng: -0.1269566,
    heading: 0,
    pitch: 15,
    panoramaGradient: "linear-gradient(120deg, #161d26 0%, #2e3b4e 45%, #1c2430 80%, #161d26 100%)",
    history: "Fundado en 1753, fue el primer museo público nacional del mundo. Su colección abarca dos millones de años de historia humana, desde la Piedra Rosetta hasta las esculturas del Partenón.",
    facts: [
      "La Piedra Rosetta fue clave para descifrar los jeroglíficos egipcios en 1822.",
      "El techo de vidrio del Gran Atrio está compuesto por 3,312 paneles de cristal, ninguno idéntico a otro.",
      "La entrada a su colección permanente es completamente gratuita desde su fundación."
    ]
  }
];
