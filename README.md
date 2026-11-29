# Senderos del Kai

Lector personal de los doce librojuegos de Kai. La app lee las copias privadas en S3 y puede guardar cada libro, los recursos incorporados y la partida en el dispositivo.

## Leer en el móvil

1. Abre tu enlace personal en el navegador. La biblioteca queda vinculada a ese dispositivo.
2. En **Inicio**, usa **Continuar** para retomar el último libro, **Nueva partida** para empezarlo desde la introducción o **Elegir libro** para abrir el catálogo.
3. Una partida nueva abre la introducción de su edición. Elige cinco disciplinas en Kai o tres en Magnakai. Al continuar uno de los cinco primeros libros desde una victoria previa, puedes conservar tus disciplinas y aprender otra. La app tira para calcular la destreza, la resistencia y el oro. En los cinco primeros libros, Dominio en el manejo de armas añade una tirada para determinar el arma que dominas. En Magnakai puedes elegir tres armas si tienes Maestría y se suman las bonificaciones de los Círculos de la Ciencia que completes. En el primer libro la tabla de azar determina el hallazgo inicial. En los siguientes puedes escoger el equipo en pantalla.
4. Puedes tocar **Guardar sin conexión** antes de empezar o desde el lector. Verás el avance de la descarga y el libro quedará guardado en la app.
5. Activa el sonido desde el lector, si lo deseas. La **Guía** abre la introducción y las tablas que incluya tu edición. En **Ficha** puedes editar valores y objetos, sacar un número al azar, guardar una copia con nombre y adjuntar medios a una sección. **Cargar partida** permite reabrir esas copias dentro de la app.

Para instalar toda la biblioteca de una vez, descarga `senderos-kai-libros.zip` del respaldo privado y selecciónalo en **Biblioteca → Importar libros**. También se pueden seleccionar varios ZIP individuales. La importación en lote conserva los volúmenes ya instalados, sus personalizaciones y sus partidas.

Cada decisión abre directamente su desenlace. El lector aplica los requisitos reconocidos de equipo, disciplinas, rango, oro, provisiones y resistencia. En el comienzo de *Huida de la Oscuridad*, **Usar Sexto sentido** aparece al haber incluido esa disciplina en la ficha. **Pagar 10 coronas** descuenta el precio del viaje al elegir esa ruta. Cuando la instrucción de azar y los intervalos cubren del 0 al 9 de forma inequívoca, **Tirar y continuar** guarda el número y abre el desenlace. Para reglas con ajustes, rondas adicionales o instrucciones ambiguas, el lector guarda la tirada y deja visible la instrucción del libro. La exportación de la partida permite restaurar el progreso tras abrir la misma edición.

**Ajustes → Animar los dados** controla la animación de las tiradas. El número y su resultado se guardan antes de mostrar el dado. La app respeta la preferencia de movimiento reducido del dispositivo. En *Huida de la Oscuridad*, **Tirar para el próximo asalto** usa la tabla de la edición importada en la cripta, el túnel, el encuentro con los tres falsos soldados, el duelo con el guardaespaldas, el ataque al carro y el combate con cuatro lobos. Registra las pérdidas y desbloquea las salidas según el resultado. En el túnel, la antorcha y la yesca iluminan la escena y evitan la penalización por oscuridad. Los efectos distinguen ataque lanzado, acierto, golpe recibido, esquiva y bloqueo cuando el texto o el resultado los indican. **Ficha → Efectos de combate** permite reproducir cada sonido durante un combate manual.

**Escuchar escena** y **Escuchar mensaje** usan una voz española marcada como local por el dispositivo. La disponibilidad depende de las voces instaladas. El lector activa seis efectos de entrada y sus fondos correspondientes según las palabras de la sección o del desenlace. Las ilustraciones incluidas en el archivo importado conservan prioridad. [Voces locales de Web Speech](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService)

Las conversaciones se muestran como un chat. **Continuar** revela cada intervención y el avance se guarda con la partida. La app detecta diálogos directos reconocibles en los archivos y usa un avatar genérico si la edición carece de retrato para el hablante.

[Ediciones de Proyecto Aon Español](https://www.projectaon.org/es/Principal/LosLibros) · [Licencia](https://www.projectaon.org/en/Main/License)

## Dirección audiovisual de los doce volúmenes

Se revisaron las sinopsis y la estructura completa de las ediciones de una sola página de Proyecto Aon en inglés. Se identificaron 4.250 secciones numeradas y se buscaron grupos de palabras relacionados con entornos, diálogo, combate, azar y sonido. Los recuentos del cuadro indican secciones con coincidencias y sirven para priorizar recursos. La edición española conserva su propia numeración y contenido importado. [Catálogo de las ediciones analizadas](https://www.projectaon.org/en/Main/Books)

| Volumen | Señal en el texto | Dirección para el arte y el sonido original |
|---|---|---|
| 1. Huida de la Oscuridad | Bosque en 115 secciones y señales de sonido en 81. | Sendero de pinos, bruma y ceniza. Viento entre ramas, agua tenue y grava. Reservar los golpes secos para un sobresalto. |
| 2. Fuego sobre el Agua | Léxico marítimo en 95, urbano en 78 y de viento o tormenta en 42. | Costa, cubierta y lámparas sobre madera mojada. Oleaje, viento y crujidos con una transición a puerto resguardado. |
| 3. Las Cavernas de Kalte | Hielo en 167 y subsuelo en 82. | Paredes frías, escalera de piedra e iluminación cian. Ráfagas abiertas y chasquidos breves que luego se apagan con el eco de cueva. |
| 4. El Abismo Maldito | Mina, cueva o túnel en 126 y señales de sonido en 88. | Pasajes excavados con vigas y faroles. Goteo disperso, madera seca, grava y una reverberación corta. |
| 5. El Desierto de las Sombras | Interior en 140 y referencias al desierto en 23. Son 400 secciones. | Contrastar piedra y tela de un mercado con roca a cielo abierto. Viento seco, tela al roce y rumor sin palabras en interiores. |
| 6. La Piedra de la Ciencia | Léxico urbano en 95 y de habla en 82. | Camino exterior más calles y mercados fortificados, usando luz de braseros. Ambiente de actividad urbana y espacio para conversaciones. |
| 7. Muerte en el Castillo | Interior en 126, subsuelo en 113 y sonido en 116. | Corredores de piedra, columnas y luz verdosa. Gotas, pasos con cola y un fondo casi en silencio para destacar ruidos puntuales. |
| 8. La Jungla de los Horrores | Agua dulce en 69 y señales de sonido en 102. | Canal estrecho en bosque húmedo, hojas cercanas y reflejos. Agua, insectos e impactos de gotas con distinta distancia. |
| 9. El Caldero del Miedo | Interior en 107, ciudad en 77 y habla en 73. | Contrastar ciudad amurallada con conductos de agua bajo piedra. Rumor urbano amortiguado, goteos y espacio para voces separadas. |
| 10. Las Mazmorras de Torgar | Bosque en 67, viento o tormenta en 76 e interior en 66. | Paso de montaña y corredores enrejados. Transición de viento abierto a metal, brasero y resonancia de pasillo. |
| 11. Prisioneros del Tiempo | Bosque en 63, señales de sonido en 92 y azar explícito en 30. | Bosque blanquecino, niebla en capas y una segunda paleta cálida y extraña. Ambiente distante, colas largas y cambios de presión puntuales. |
| 12. Los Señores de la Oscuridad | Léxico marítimo en 107, viento o tormenta en 65 y combate en 160. | Costa negra y piedra recortada por luz cálida. Oleaje severo, viento y una textura grave que deje espacio a los impactos. |

La biblioteca incluye **12 portadas, 12 fondos, 12 pistas de ambiente y 12 temas musicales** originales. Las **350 secciones de Huida de la Oscuridad** tienen su propia ilustración, ambiente y música. En 235 secciones se reproduce además un efecto puntual. El segundo rayo del templo, la embestida en el bosque y los encuentros del pantano y de las ruinas tienen imágenes y efectos según el resultado. Los 29 encuentros con estadísticas de combate de la edición española tienen rondas integradas. El kraan de la cima exige ganar antes de tirar para descender. El ermitaño permite trocar un arma que lleves y Banedon entrega el colgante al concluir su conversación.

El primer volumen incorpora retratos y 24 dramatizaciones con voz sintética para los diálogos directos identificados por el lector. **Escuchar mensaje** reproduce el texto de la edición con la voz local. **Escuchar dramatización** reproduce la pista interpretada. El médico restituye la resistencia inicial guardada en la ficha. Si la partida es anterior a este cambio, la app te pide registrar ese valor. Al terminar la audiencia final, puedes abrir *Fuego sobre el Agua* desde el lector. Las imágenes de origen y las pistas maestras se conservan en S3 privado. El sitio distribuye las pistas de escena en MP3.

En *Huida de la Oscuridad*, el lodazal conserva entre sesiones cada intento de rescate y cambia la ilustración y el sonido a medida que aumenta el peligro. La caída de las escaleras descuenta dos puntos de resistencia en su rama. En *Fuego sobre el Agua*, la ficha registra compras, donaciones, heridas y raciones. El oficial naval reconoce los papeles que llevas. Las opciones para mostrar el Sello, pagar el peaje o entregar la Lanza Mágica dependen de la ficha. Las tiradas de la serpiente, del veneno, de la cuerda entre los barcos y del mástil tienen desenlaces ilustrados. El oleaje cambia el equipo que conservas y la conversación con Gashgiss avanza intervención por intervención. La tienda y el armero de Ragadorn usan los precios de la edición. El capitán entrega el salvoconducto rojo y la Puerta Roja responde al color registrado en la ficha. Las señales al pesquero abren dos desenlaces ilustrados. La rueda de carro guarda la apuesta y el resultado y solo permite usar una vez la ficha de plata. El pulso usa la tabla de combate sin modificar la resistencia fuera de la prueba. La ficha permite beber la poción curativa y la caja del camarote tiene dos desenlaces según cómo la abras. Si terminaste el primer libro con la Estrella de Cristal, puedes elegir llevarla al segundo durante la preparación. Puedes ganar la Lanza Mágica y conservarla para las ramas que la exigen. Durante la travesía, el lector aplica Curación o recupera la mitad de las pérdidas de combate registradas. Al cerrar la historia, puedes abrir *Las Cavernas de Kalte* desde el desenlace.

Las **350 secciones de Fuego sobre el Agua** tienen ilustración, ambiente y música originales. Hay 134 intervenciones dramatizadas y 31 encuentros integrados con la tabla de combate. Los dados de Portholes resuelven la apuesta de tres coronas y guardan la tirada, la imagen y el efecto de cada resultado. Si dos jugadores empatan en la suma más alta, la app devuelve la apuesta. El doble cero decide según el orden de tirada. La factoría usa los precios de la edición, incluido el precio por ración, y la cena del capitán comprueba si llevas provisiones.

*Las Cavernas de Kalte* incorpora las 350 escenas con medios originales y 70 intervenciones dramatizadas. El desembarco permite elegir la ruta del glaciar de Viad o la de la llanura de Hrod. Si terminaste *Fuego sobre el Agua* con la Espada del Sol, puedes elegir llevarla a Kalte. En el trineo, la ficha comprueba la espada y Poder mental sobre la materia. Si faltan ambos, la tirada abre uno de tres desenlaces ilustrados. Poder mental sobre la materia y Ataque psíquico dan la bonificación de la edición al abrir el frasco. El aceite de Baknar cambia la rama de la ventisca y la tirada al esconderte del Kalkoth. Los suministros rescatados respetan los ocho espacios de la mochila. Al abandonar el trineo, los guías avistan a los exploradores y la ilustración acompaña la conversación. El traslado de Loi-Kymar y el regreso del Cardonal tienen imágenes y efectos propios. Los Kalkoth conducen al desenlace de herida en cuanto el viajero pierde resistencia. El Javek obliga a efectuar una segunda tirada si alcanza al viajero. Las dos consecuencias del mordisco y el desenlace fatal al cruzar el agua helada tienen imágenes y sonidos propios. Al distraer al guardia, la app descuenta las coronas elegidas y la tirada abre el resultado. El cruce del río tiene en cuenta Caza y la resistencia actual. Para cruzar la grieta de la lámpara de M’lare necesitas una cuerda, que recuperas al llegar al otro lado. Rastreo, Caza o Sexto Sentido aplican una sola bonificación al esquivar la lanza. La visita a Ragadorn desbloquea una pregunta para Tyan cuando tu partida de Fuego sobre el Agua tiene registrada esa visita. La transformación de Tyan cambia la imagen y el efecto después de su intervención. El explorador sobre esquís se resuelve en un asalto con tres desenlaces. Contra el Akraa’Neonor, el número de asaltos determina el destino de Loi-Kymar. La poción de Alether da cuatro puntos de destreza durante un combate si puedes tomarla antes de empezar. El deslumbramiento del glaciar, el campamento y los túneles tienen arte y mezcla propios. La imagen de la venda y la caída de la lona aparecen al terminar el diálogo. El combate del túnel resuelve tres Kalkoths en orden y lleva al desenlace de herida en cuanto pierdes resistencia. La cascada y la puerta tienen rutas según el equipo y Caza. La ficha permite elegir los objetos aplastados, limpiar la llave y guardar por separado la lanza y el disco. Sexto Sentido ajusta la tirada del fondo de la grieta. El rescate de Tygon y las hierbas de Loi-Kymar actualizan la resistencia al terminar la conversación. El altar aplica la descarga según la disciplina elegida. La Esfera de Fuego se recupera después de ahuyentar al Javek y la poción de Laumspur se puede usar desde la ficha. El disfraz abre dos rutas y los guardias aturdidos por las hierbas caen al tercer asalto. Fenor aporta tres puntos de daño por asalto, y una herida abre el desenlace del veneno. Caza y Sexto Sentido modifican sus tiradas y pueden reducir el daño al quitar el brazalete.

*El Abismo Maldito* incluye 31 escenas con ilustraciones y ambientación propias. La visita a la cabaña conserva el pergamino como objeto especial. El camino de los carromatos y las dos salidas del campamento cambian la ilustración y el sonido. En el lodazal, el lector cobra una ración o descuenta resistencia incluso si elegiste Caza. Los diálogos incluyen retratos de la caravana y se escuchan con la voz del dispositivo. Para mostrar la insignia debes conservarla en la ficha. La captura bajo la cúpula añade las coronas y las provisiones. La ficha con ocho disciplinas abre la ruta del Guerrero del Kai en la llanura. El combate de las ruinas se resuelve con tiradas.

*La Jungla de los Horrores* alcanza 66 escenas con medios propios. Los tramos nuevos abarcan la posada, el molino, la abadía, Stia y la barcaza.

*Muerte en el Castillo* incorpora las 350 escenas con recursos originales para el desembarco, la fisura y los túneles. La conversación inicial tiene seis intervenciones con retratos y voces de Rimoah, Paido y Ardan. Adivinación abre un desvío en el malecón y Medicina permite salir del agua por otra ruta. El combate contra las ratas aplica la bonificación del Círculo de Luz. El combate entre las algas descuenta resistencia por la falta de aire. El veneno del Lekhor triplica el daño recibido en los asaltos. Si el desembarco moja tu mochila, eliges qué objetos pierdes antes de seguir. En los túneles la luz, la Llave de Oro y el equipo abren rutas. La llave, la flecha y el escudo también modifican el acceso y el combate en la puerta de hierro y la pasarela. El rastrillo, los murciélagos y el combate con los Dhax responden a las disciplinas o las flechas del inventario. Tavig se presenta en un diálogo que avanza mensaje por mensaje y puede escucharse con las voces del dispositivo. Las disciplinas abren salidas de la cripta, y en el juicio de Zahda la escucha también se apoya en el dispositivo. La confiscación y la restitución actualizan la ficha. Las rutas del laberinto, la burbuja, el pedestal y las salidas de Zahda responden al equipo y a las tiradas correspondientes. El puente aplica la bonificación de Arte de Cazar y permite retirarse tras el tercer asalto. Rahkos y el Oudagorg modifican el combate y la adgana afecta la Destreza. La salida al lago conserva las armas y los objetos especiales al perder la mochila. Medicina recupera un punto al salir de una escena sin combate en los volúmenes 7 a 9.

Para regenerar sus pistas desde el código, ejecuta `node scripts/audio-kai-pilot.mjs` para *Huida de la Oscuridad* o `node scripts/audio-kai-pilot.mjs ls-2` para *Fuego sobre el Agua*. Después ejecuta `python scripts/compress-scene-audio.py`. Instala el codificador con `python -m pip install --target .private/audio-tools lameenc==1.9.0`. El respaldo de S3 incluye los MP3 listos para compilar y los WAV para futuras ediciones.

Al guardar un libro, la app descarga los recursos específicos publicados de ese volumen. Para un libro que ya tienes guardado, usa **Actualizar recursos sin conexión** en sus opciones. El inventario registra cuándo una escena se ambienta sin un efecto puntual.

## Paquetes y reglas

Importa un `book.json` individual, o un ZIP que lo incluya junto a archivos de medios. Las rutas en el manifiesto son relativas a `book.json`. También se admiten ZIP del Proyecto Aon con XHTML por sección, y XHTML consolidado con anclas `sectN`. El importador conserva texto y enlaces usando un documento inerte y valida todos los destinos antes de guardar.

El manifiesto requiere `id`, `title`, `start` y un objeto `scenes`. Cada escena tiene `text` y admite `title`, `image`, `character`, `dialogue`, `audio` y `choices`. Una elección puede tener un destino directo `to`, o `check` con `sides`, `threshold` y destinos `success` y `failure`. Las consecuencias admiten cambios en `endurance`, `gold`, `take` y `drop`. Una elección puede requerir objetos con `requires`.

Cada clip usa `src`, `category` y, opcionalmente, `loop` o `frequency`. Las categorías admitidas son `ambiente`, `musica`, `efectos` y `voces`. Las frecuencias son `entrada`, `partida` y `siempre`.

## Desarrollo y despliegue

El código se versiona en GitHub. El respaldo privado de S3 conserva los archivos que carga la app, las imágenes fuente y los doce ZIP originales de Proyecto Aon con un catálogo de procedencia y sumas SHA-256. Para recuperar el entorno en otra PC, configura tu perfil de AWS CLI y ejecuta desde el clon:

```powershell
pwsh -File scripts/restore-media.ps1 -Profile personal
```

Para recuperar también el material de análisis, añade `-IncludeBooks -IncludeImageSources -IncludeSceneAudit`. Los libros quedan en `.private/books`, los archivos de imagen fuente en `.private/image-sources` y el inventario en `.private/scene-audit`. El script puede recibir `-Bucket` si hay más de un respaldo en la cuenta. `media/` contiene las imágenes, el audio y los iconos que usa la compilación.

`-IncludeCollection` descarga la colección en `.private/collections`. `node scripts/bundle-books.mjs` puede reconstruirla desde los doce ZIP y las sumas SHA-256 de `.private/books/catalog.json`.

```powershell
npm ci
npm test
npm run build
npm start
```

El servidor local escucha en `http://127.0.0.1:4173/`. La compilación usa Node 22 o posterior y precarga archivos estáticos mediante un service worker con versión. IndexedDB guarda los paquetes, las partidas y los ajustes. `node scripts/audio.mjs` regenera la música y los efectos temáticos.

```powershell
pwsh -File scripts/deploy-aws.ps1 -Profile personal -Region us-east-1
```

El script compila, empaqueta y publica el sitio en AWS Amplify Hosting. Usa `amplify:ListApps`, `amplify:CreateApp` si hace falta, `amplify:ListBranches`, `amplify:CreateBranch` si hace falta, `amplify:CreateDeployment`, `amplify:StartDeployment` y `amplify:GetJob`. La generación de voces usa `polly:SynthesizeSpeech`. El sitio aloja la app, sus recursos originales y los enlaces de descarga. El contenido importado y el progreso se abren desde el almacenamiento local. AWS puede cobrar por almacenamiento y transferencia del alojamiento y por síntesis de voz. [Despliegue manual en Amplify](https://docs.aws.amazon.com/amplify/latest/userguide/manual-deploys.html) · [Precios de Amplify](https://aws.amazon.com/amplify/pricing/)

## Verificación de la entrega

Los doce ZIP españoles se validaron con el importador final. El resultado fue de 4.250 secciones, 6.916 enlaces internos y 458 archivos gráficos de las ediciones, incluidos mapas y tablas. Cada sección tiene un fondo y un ambiente temático disponible como alternativa a los recursos propios de la edición.

La revisión de las doce ediciones identificó 102 secciones con tirada automática y 216 con tirada asistida. *Huida de la Oscuridad* tiene 18 secciones con tiradas automáticas y el inventario no detectó instrucciones visibles de salto a páginas en los doce volúmenes. El inventario distingue el contexto inferido de cada escena y los recursos producidos para ella. El sonido temático se sintetiza con `scripts/audio.mjs` y las pistas de escena con `scripts/audio-kai-pilot.mjs`.

El lector se prueba con Chromium y WebKit en tamaños de móvil. La prueba comprueba la creación de partida, las voces, las tiradas y la disponibilidad sin conexión de las imágenes, música y efectos de escena. La instalación desde el menú del sistema queda por comprobar en teléfonos físicos.

### Inventario por sección

`node scripts/audit-scenes.mjs` analiza los 12 ZIP después de `npm run build`. Usa Edge en Windows y Chromium en los demás sistemas. El navegador trabaja con los ZIP de `.private/books` y el servidor local. Puedes pasar la carpeta de entrada y de salida como argumentos. La salida predeterminada es `.private/scene-audit` y contiene un JSON por volumen y `summary.json`. Registra la huella SHA-256 de la edición, los recursos visuales, el ambiente, la música, el efecto principal, las señales secundarias, el diálogo directo, el habla descrita y los puntos de revisión. Los informes guardan metadatos y números de sección. Los términos y textos completos siguen en las copias privadas del lector.

La sección 30 de *Las Mazmorras de Torgar* figura fuera del grafo. La nota 4 de la edición española la identifica como duplicado editorial de la 299. Ambas llevan a la 136 y la 299 es accesible durante la partida. El recuento conserva las dos secciones de la edición.

La biblioteca de ambiente incluye ocho nuevos pares de imágenes y sonidos reutilizables. Son detalles originales de fantasía para pasos sobre grava, cuerda, polvo de caída, cascos, gritos no verbales, gruñidos, salpicaduras y hielo. Las imágenes se generaron juntas en una lámina y se recortaron para la app. El lector aplica un efecto principal al entrar en una sección y reserva el silencio explícito para los pasajes donde el texto lo indica. Las coincidencias son orientativas y el inventario permite revisar las escenas con varias señales o con necesidades de retratos, voces e ilustraciones específicas.

Se añadieron doce capas de luz originales generadas en una lámina de ambientes genéricos sin personajes. Para las secciones con arte contextual, la app combina la capa, el fondo y un encuadre estable para cada sección. Cuando identifica dos señales, el efecto secundario entra después y con menor volumen. El inventario registra ambas capas de audio y la composición aplicada. Los mensajes sin audio grabado emplean voces locales en español, con una selección estable por hablante cuando el sistema dispone de varias voces.

### Recuperar la biblioteca y las partidas

Desde **Ajustes → Exportar respaldo**, guarda un ZIP con las partidas, los ajustes y los archivos que agregaste a las escenas. En el otro dispositivo, importa primero los libros y después usa **Ajustes → Restaurar respaldo**. La restauración compara la huella de la edición antes de aplicar el progreso y la personalización. El paquete de libros y el respaldo personal son dos archivos distintos.

En **Inicio**, el libro destacado es *Huida de la Oscuridad* o el último volumen abierto. Abre el enlace personal una vez en cada dispositivo. **Iniciar lectura** carga la edición en el lector desde S3 privado, y **Guardar sin conexión** conserva el libro en el dispositivo. **Cargar partida** acepta una partida individual o un respaldo. En móvil, la navegación inferior deja a mano el inicio, la biblioteca y los ajustes.

El acceso personal usa el stack de `scripts/personal-library.yml` y la clave local. Ejecuta `scripts/deploy-personal-library.ps1` con el perfil de AWS correspondiente. El script usa la clave existente o genera una para un stack nuevo. La clave y el enlace de activación quedan en `.private`. El despliegue web incorpora solo la dirección del servicio. Los archivos de la edición se leen desde S3 privado mediante solicitudes autenticadas. Para una compilación sin ese servicio, omite `.private/library-config.json` y la variable `KAI_BOOK_ENDPOINT`.

`node scripts/smoke-reader.mjs <URL>` comprueba el inicio, las reglas, la activación, el guardado en el lector y la reanudación en modo avión. En local usa Chromium y la edición de prueba de `.private/books`. En el sitio publicado usa Chromium y WebKit con la clave local y la biblioteca privada real.

Desde **Ficha → Personalizar escena**, agrega una ilustración, ambientes, música, efectos o voces. Cuando la escena contiene mensajes, elige uno para agregar su retrato y grabación. Cada decisión conduce a su destino dentro del lector. La ficha filtra los requisitos de letra clara que reconoce la app. Las condiciones combinadas o ambiguas se conservan para que las evalúe el lector. **Ficha → Registrar ronda** aplica a la resistencia las pérdidas que indique la edición.

El inventario ahora registra las tiradas, los destinos y la cobertura del grafo de enlaces. La clasificación de finales y saltos especiales se basa en indicios del texto. La ficha privada de cada sección indica los casos que requieren revisión manual, incluido el arte local, el habla descrita y las alternativas de sonido.

Los campos `production` del inventario indican los recursos específicos que existen y los que faltan. El recuento `originalMedia` requiere arte original y audio propio cuando la escena lo pide. Los recursos temáticos siguen disponibles durante la producción y se contabilizan aparte.

`node scripts/smoke-release.mjs http://127.0.0.1:4173/` comprueba la colección de doce volúmenes, el combate, el salto por número y la restauración en un perfil nuevo sin conexión. Usa los ZIP privados ya recuperados y los perfiles móviles de Chromium y WebKit.

Los paquetes desplegables se archivan por revisión en el prefijo privado `project/releases/`. Para recuperar una publicación anterior, descarga su ZIP y pásalo a `scripts/deploy-aws.ps1 -ArchivePath <archivo.zip> -Profile personal`. El script publica el paquete indicado y registra el trabajo confirmado de Amplify.
