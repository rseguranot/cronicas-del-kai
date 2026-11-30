param(
  [string]$Profile = 'personal',
  [string]$Region = 'us-east-1',
  [ValidateSet('ls-1','ls-2','ls-3','ls-10','ls-11')]
  [string]$Volume = 'ls-1',
  [switch]$Draft,
  [switch]$Replace
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$Output = if ($Draft) { Join-Path $Root ".private/voice-drafts/$Volume" } else { Join-Path $Root "media/scenes/$Volume" }
$Drafts = Join-Path $Root ".private/voice-scripts/$Volume"
New-Item -ItemType Directory -Path $Output, $Drafts -Force | Out-Null

$Lines = @(
  @{ File = '24-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '125%'; Body = '¡Salta del pescante! ¡Nos han tendido una emboscada!' }
  @{ File = '30-voz-1'; Voice = 'Lupe'; Language = 'es-US'; Rate = '119%'; Body = '¡Por el norte! ¡Apartaos del camino y buscad refugio entre los árboles!' }
  @{ File = '82-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '100%'; Body = 'La línea no aguantará. <break time="220ms"/> Lleva mi aviso al Rey. La ayuda que necesitamos está en Durenor. Monta en mi caballo y no pares hasta llegar a la capital.' }
  @{ File = '88-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '84%'; Body = 'Señor, por favor... <break time="380ms"/> El brazo ya no me responde. ¿Podéis hacer algo?' }
  @{ File = '136-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '102%'; Body = '¡Pegados al suelo! <break time="160ms"/> Que nadie se mueva hasta mi señal.' }
  @{ File = '139-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '117%'; Body = '¡Guardias, cerrad el paso! ¡Que ese hombre no salga del patio!' }
  @{ File = '155-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '94%'; Body = 'Nos dijeron que no quedaba nadie del Kai. <break time="220ms"/> Después de lo que hemos visto en el camino, encontraros aquí nos devuelve el ánimo.' }
  @{ File = '212-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '91%'; Body = 'Ya ha pasado el peligro. El cuerpo sanará si le dais tiempo. <break time="310ms"/> Pero habéis despertado como si aún llevarais encima todo el camino. Decidme, ¿qué os trae hasta aquí?' }
  @{ File = '232-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '96%'; Body = 'Hasta aquí llegáis solo, forastero. <break time="260ms"/> Dejad la bolsa en el suelo y podréis seguir de una pieza.' }
  @{ File = '241-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '116%'; Body = '¡Corred! ¡Fuera de las ruinas!' }
  @{ File = '282-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '107%'; Body = '¡Apartaos, por favor! <break time="150ms"/> La mujer del cocinero está a punto de dar a luz. Traigo los remedios y me esperan dentro.' }
  @{ File = '288-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '96%'; Body = '¡Un señor del Kai, al fin! <break time="230ms"/> ¿Han podido salir los demás? Si traéis noticias del monasterio, el Consejo necesita oírlas.' }
  @{ File = '307-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '89%'; Body = 'Lleva muchos años conmigo este martillo. <break time="290ms"/> Si quieres cambiarlo por un arma tuya, puedo dejarlo en tus manos. Todavía necesito algo con que defenderme.' }
  @{ File = '318-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '103%'; Body = '¡Bajad las ballestas! Es del Kai. <break time="230ms"/> Decidme que hay más. Nos están cercando y necesitamos vuestra ayuda.' }
  @{ File = '325-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '125%'; Body = '¡Atrás! ¡Al bosque!' }
  @{ File = '325-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '114%'; Body = '¡Escóndete bien! ¡Volveremos!' }
  @{ File = '349-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '91%'; Body = 'Os debo la vida. <break time="220ms"/> Apenas me quedaban fuerzas para contenerlos. Os agradezco que hayáis acudido.' }
  @{ File = '349-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '96%'; Body = 'Soy Banedon, de la Estrella de Cristal. Mi maestro me mandó al monasterio. Llevaba una advertencia para el Kai.' }
  @{ File = '349-voz-3'; Voice = 'Andres'; Language = 'es-MX'; Rate = '96%'; Body = 'Abrí la carta antes de llegar. <break time="210ms"/> Mis compañeros se dispersaron cuando nos atacaron las criaturas aladas, y no he vuelto a verlos.' }
  @{ File = '349-voz-4'; Voice = 'Andres'; Language = 'es-MX'; Rate = '92%'; Body = 'Alguien debió avisar al enemigo. <break time="250ms"/> Se habla de un miembro de nuestra hermandad que ha desaparecido. Tal vez cruzó al otro bando.' }
  @{ File = '349-voz-5'; Voice = 'Andres'; Language = 'es-MX'; Rate = '94%'; Body = 'Tomad el medallón. Es la señal de nuestra hermandad. En vuestro camino lo necesitaréis más que yo.' }
  @{ File = '349-voz-6'; Voice = 'Andres'; Language = 'es-MX'; Rate = '101%'; Body = 'Ya hemos tardado demasiado. Pueden volver en cualquier momento. <break time="200ms"/> Que los dioses os acompañen.' }
  @{ File = '350-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '92%'; Body = 'Acercaos. <break time="300ms"/> Vuestros maestros habrían reconocido el valor que os trajo hasta esta sala. Lo que habéis contado nos duele a todos. Habéis hecho bien en llegar.' }
  @{ File = '350-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '89%'; Body = 'El reino aún os necesita. <break time="350ms"/> En Durenor está la Espada del Sol. Si podemos traerla, nuestras gentes tendrán una oportunidad. ¿Aceptaréis viajar en su busca?' }
)

if ($Volume -eq 'ls-2') {
  $Lines = @(
    @{ File = '1-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '102%'; Body = 'Ya estamos en los muelles. Veis esa carabela de allá, la de la borda verde. Es el Cetro Verde, vuestro barco.' }
    @{ File = '1-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '95%'; Body = 'Preguntad por Ronan al otro lado de la plaza. Es el primer oficial del Cetro y os espera en El Buen Ánimo.' }
    @{ File = '15-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '93%'; Body = 'Tomé vuestra historia por una mentira. <break time="250ms"/> Mi deber me obliga a quedarme en la frontera, pero puedo ayudaros a seguir. Mirad qué podéis aprovechar de lo que tengo aquí.' }
    @{ File = '15-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '90%'; Body = 'Seguid el Rymerift hacia el norte hasta que veáis el puente. Si los soldados os detienen, decid «ocaso». Encontraréis el camino de Port Bax en la otra orilla.' }
    @{ File = '22-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '122%'; Body = '¡A proa, por estribor! ¡Hay una nave a la deriva!' }
    @{ File = '26-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '74%'; Body = 'Envaina esa hoja. <break time="440ms"/> Si la bajas, este tormento terminará.' }
    @{ File = '29-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '128%'; Body = '¡Arde la bodega! ¡Traed cubos!' }
    @{ File = '29-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '94%'; Body = 'Acompañadme al camarote. Tengo algo que deciros a solas.' }
    @{ File = '37-voz-1'; Voice = 'Lupe'; Language = 'es-US'; Rate = '96%'; Body = 'Si el camino sigue así, estaremos en Ragadorn dentro de seis horas. <break time="210ms"/> Sentaos aquí, os haré sitio.' }
    @{ File = '37-voz-2'; Voice = 'Lupe'; Language = 'es-US'; Rate = '91%'; Body = 'Desde que murió Killean, su hijo Lachlan manda allí como un pirata. Sus mercenarios nos cobran hasta por respirar. <break time="290ms"/> Cuando lleguéis, buscad la próxima diligencia.' }
    @{ File = '47-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '118%'; Body = '¡Deteneos! Antes de dar un paso más, decid la contraseña.' }
    @{ File = '49-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '90%'; Body = 'No hemos visto al enemigo, y ya hemos perdido dos barcos. Hay enfermos y heridos en cada cubierta. <break time="270ms"/> Si la suerte no cambia, llegaremos a Holmgard sin fuerzas para romper el cerco.' }
    @{ File = '50-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '90%'; Body = 'Ya está pagado. Quizás algún día tengáis ocasión de hacer lo mismo por mí.' }
    @{ File = '53-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '97%'; Body = 'Escuchad, hombres. El fuego se llevó gran parte de las provisiones. <break time="280ms"/> Habrá una ración al día y guardia junto al agua. Con buen viento estaremos en Port Bax en dos días. A bordo, todos debemos respetar el reparto.' }
    @{ File = '55-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '101%'; Body = 'Mirad cómo toma el filo este acero. Forjado en Durenor. Por doce coronas podéis llevaros la espada.' }
    @{ File = '56-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '97%'; Body = 'La llave del cuatro. Subid la escalera del fondo y tomad la segunda puerta a la izquierda. Dejadla libre una hora después del alba.' }
    @{ File = '57-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '105%'; Body = 'Guardad vuestras monedas... si podéis. <break time="150ms"/> Un soldado de Durenor no vende su puesto.' }
    @{ File = '62-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '89%'; Body = 'A estas horas, un salvoconducto rojo se concede por un asunto urgente. Mostradme vuestra documentación y la autorización de la comandancia.' }
    @{ File = '68-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '104%'; Body = 'Soy soldado de Durenor. En mi puesto esas monedas no compran nada.' }
    @{ File = '69-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '115%'; Body = '¡Mantened la línea! ¡No les dejéis avanzar!' }
    @{ File = '73-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '86%'; Body = 'Así que al fin has subido, Lobo Solitario. <break time="250ms"/> Estaba esperando este momento.' }
    @{ File = '73-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '90%'; Body = 'Ya no llegarás a tu reino. <break time="180ms"/> Aquí acaba tu misión.' }
    @{ File = '74-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '118%'; Body = '¡Las velas rojas! ¡Son de Lakuri! <break time="140ms"/> ¡A la borda, deprisa!' }
    @{ File = '74-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '94%'; Body = 'Mira el acero. Esta hoja viene de las fraguas de Helgedad. <break time="200ms"/> Los piratas no forjan armas así.' }
    @{ File = '75-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '90%'; Body = 'Buenas noches. ¿Venís a solicitar permiso para comerciar?' }
    @{ File = '75-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '95%'; Body = 'La firma va aquí y los derechos son diez coronas. Con eso puedo entregaros el permiso ahora mismo.' }
    @{ File = '79-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '96%'; Body = 'Venid, Lobo Solitario. <break time="180ms"/> Aún debemos preparar vuestro regreso a Sommerlund.' }
    @{ File = '80-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '97%'; Body = 'Si venís de parte del rey, lleváis su sello. Ponedlo a la vista, por favor.' }
    @{ File = '81-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '124%'; Body = '¡Lancha a babor! ¡Está a la deriva, junto a la popa!' }
    @{ File = '99-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '118%'; Body = '¡Velas a la vista, por la proa! ¡Babor!' }
    @{ File = '99-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '100%'; Body = 'Acercaos a la borda. Vuestros ojos ven más lejos que los míos. ¿Qué lleva en el mástil?' }
    @{ File = '100-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '118%'; Body = '¡Cada uno a su puesto de combate!' }
    @{ File = '100-voz-2'; Voice = 'Pedro'; Language = 'es-US'; Rate = '121%'; Body = '¡A cubierta, todos! ¡Ahora!' }
    @{ File = '100-voz-3'; Voice = 'Andres'; Language = 'es-MX'; Rate = '124%'; Body = '¡Salid del barco! ¡Se va a pique!' }
    @{ File = '101-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '120%'; Body = '¡Capitán, sale humo de la bodega! ¡Hay fuego!' }
    @{ File = '101-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '97%'; Body = 'Quedaos conmigo, señor. Debo hablaros a solas.' }
    @{ File = '115-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '105%'; Body = 'Decidme a qué venís. <break time="220ms"/> Pensad bien la respuesta. No tolero las mentiras ante mi puerta.' }
    @{ File = '117-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '108%'; Body = 'Ragadorn, al mediodía. Son tres coronas si vais dentro o una si no os importa viajar en el techo.' }
    @{ File = '163-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '108%'; Body = 'Con este velamen y esta proa, esa nave no puede alcanzarnos. Ya veréis cómo se queda atrás.' }
    @{ File = '163-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '96%'; Body = 'En todos mis años de mar, jamás he visto venir a los de Lakuri tan al norte. <break time="250ms"/> Deben de buscar algo de mucho valor.' }
    @{ File = '236-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '103%'; Body = 'Venid conmigo, señor. Necesito deciros algo en privado.' }
    @{ File = '326-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '124%'; Body = '¡Agarraos todos! ¡Nos vamos a estrellar contra su costado!' }
    @{ File = '123-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '96%'; Body = 'Venid, caballero. Salvamos un obstáculo. Aún tenemos que disponer el viaje de vuelta a Sommerlund.' }
    @{ File = '126-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '111%'; Body = 'Estos papeles no fueron expedidos aquí. <break time="190ms"/> ¡Guardias! Llevad al forastero fuera.' }
    @{ File = '130-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '89%'; Body = 'Todos necesitamos refugio esta noche. Entiendo que andéis corto de dinero. Permitidme invitaros.' }
    @{ File = '130-voz-2'; Voice = 'Pedro'; Language = 'es-US'; Rate = '93%'; Body = 'Posadero, una habitación para mi compañero. Aquí está la corona.' }
    @{ File = '131-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '125%'; Body = '¡Cerradle el paso! ¡Que no llegue al puente!' }
    @{ File = '135-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '98%'; Body = 'Allí, entre aquellos árboles, tenéis donde pasar la noche.' }
    @{ File = '184-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '97%'; Body = 'Me alegro de teneros con nosotros, Señor del Kai. Hoy habéis luchado por todos los que vamos a bordo.' }
    @{ File = '222-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '91%'; Body = 'Mirad esa vasija y los trapos. Los encontré junto a las provisiones, empapados en aceite. <break time="240ms"/> Alguien ha prendido fuego a la bodega para que no lleguemos a Durenor.' }
    @{ File = '222-voz-2'; Voice = 'Pedro'; Language = 'es-US'; Rate = '122%'; Body = '¡Barco a la vista! ¡Por la proa, a babor!' }
    @{ File = '294-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '90%'; Body = 'Mirad esta cimitarra. La forjaron en Helgedad. Ningún hombre de Lakuri trabaja así el acero.' }
    @{ File = '144-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '109%'; Body = 'Usted viene de fuera. <break time="240ms"/> Por favor, dígame de dónde.' }
    @{ File = '144-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '99%'; Body = '¿No será usted uno de esos gritos negros?' }
    @{ File = '144-voz-3'; Voice = 'Andres'; Language = 'es-MX'; Rate = '104%'; Body = 'Venga conmigo. Conozco un paso por el que no podrán encontrarle.' }
    @{ File = '144-voz-4'; Voice = 'Andres'; Language = 'es-MX'; Rate = '106%'; Body = 'A la izquierda, por aquí. <break time="170ms"/> El resto del túnel es seguro.' }
    @{ File = '148-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '106%'; Body = 'Para Durenor, vaya a la puerta oriental. Allí sale una diligencia a la una. <break time="140ms"/> Si se da prisa, aún la alcanza.' }
    @{ File = '175-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '92%'; Body = 'Ya se nos escapa. Mire hacia el horizonte. <break time="250ms"/> El barco al que va no enarbola bandera. Jamás vi un casco de esa forma.' }
    @{ File = '193-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '87%'; Body = 'Ojalá amaine. <break time="250ms"/> Aunque consigamos atracar con todos los barcos, dudo que mis hombres tengan fuerzas para combatir.' }
    @{ File = '209-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '99%'; Body = '¡Escuchadme todos! El fuego ha echado a perder las provisiones y el agua. Viramos a Ragadorn. Allí repararemos el barco y volveremos a cargar.' }
    @{ File = '209-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '90%'; Body = 'Ocho horas hasta Ragadorn, señor. <break time="230ms"/> Mi obligación sigue siendo entregaros sano y salvo.' }
    @{ File = '216-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '85%'; Body = 'Los Señores de la Oscuridad saben doblegar la voluntad. <break time="330ms"/> ¿Cómo se lucha contra algo que no se ve? Si este embrujo nos sigue hasta tierra, mis hombres apenas podrán alzar un arma.' }
    @{ File = '284-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '92%'; Body = 'Identifíquese. <break time="240ms"/> ¿Qué lo ha traído al Tarnalin?' }
    @{ File = '284-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '113%'; Body = '¡Cochero! A Hammerdal. ¡Sin demora!' }
    @{ File = '108-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '92%'; Body = 'No fue un accidente... <break time="250ms"/> Vi a alguien...' }
    @{ File = '119-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '78%'; Body = 'Fueron... <break time="250ms"/> piratas.' }
    @{ File = '119-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '93%'; Body = 'Conozco ese modo de atacar. Son los piratas de Lakuri. <break time="270ms"/> Algo valioso debió traerlos tan lejos de sus islas.' }
    @{ File = '120-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '98%'; Body = '¡Al fin a bordo, caballero! Temí que se os llevara el mar. <break time="220ms"/> Volveos hacia la borda. Su nave capitana está ardiendo.' }
    @{ File = '120-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '115%'; Body = '¡Mirad cómo desaparecen! ¡El hechizo se ha roto! ¡La victoria es nuestra!' }
    @{ File = '311-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '95%'; Body = 'Retiraos conmigo, caballero. <break time="180ms"/> Contra esos seres una espada corriente apenas sirve. Quedaos entre los helechos.' }
    @{ File = '314-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '88%'; Body = 'Al fondo de la galería. Vuestra puerta es la roja, con el dos.' }
    @{ File = '314-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '98%'; Body = 'Conviene que hablemos del camino de mañana.' }
    @{ File = '314-voz-3'; Voice = 'Andres'; Language = 'es-MX'; Rate = '100%'; Body = '¿Os parece bien volver a la barra dentro de una hora? Decidiremos entonces.' }
    @{ File = '314-voz-4'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '88%'; Body = 'Nos han traicionado. <break time="320ms"/> El enemigo ya está haciendo lo que puede para que no lleguéis a Durenor.' }
    @{ File = '314-voz-5'; Voice = 'Pedro'; Language = 'es-US'; Rate = '90%'; Body = 'La cena corre por cuenta de un amigo vuestro.' }
    @{ File = '327-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '111%'; Body = 'Si buscáis el puerto, conozco el camino. Por unas monedas os puedo ayudar.' }
    @{ File = '327-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '108%'; Body = 'Llevad estos papeles a la atalaya. Allí os darán el salvoconducto rojo. Por seis coronas el sobre es vuestro.' }
    @{ File = '58-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '94%'; Body = 'Habéis jugado con valor, viajero. <break time="220ms"/> Mirad dónde queda vuestra pieza si muevo la mía aquí.' }
    @{ File = '58-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '95%'; Body = 'Si mañana os queda ánimo, podemos probar otra partida. Os daré ocasión de recuperar la apuesta.' }
    @{ File = '58-voz-3'; Voice = 'Andres'; Language = 'es-MX'; Rate = '92%'; Body = 'Puede ser, capitán.' }
    @{ File = '136-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '101%'; Body = 'Si vais a Port Bax, son veinte coronas por el asiento. El carruaje sale de esta misma puerta.' }
    @{ File = '140-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '93%'; Body = 'Ya habéis cruzado. Debo volver al puente antes de que llegue la guerra a esta frontera. <break time="220ms"/> Que os vaya bien, caballero del Kai.' }
    @{ File = '156-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '116%'; Body = 'Pues tendremos que dejaros aquí, forastero. El resto del viaje os toca hacerlo a pie.' }
    @{ File = '170-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '101%'; Body = 'Esto os acredita como mercader. <break time="190ms"/> Para entrar en la zona naval, mostradme un salvoconducto rojo.' }
    @{ File = '174-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '105%'; Body = '¿Campesino, decís? Un campesino jamás habría podido pagar ese caballo. <break time="180ms"/> Decidme de quién lo habéis robado.' }
    @{ File = '176-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '105%'; Body = 'Si nuestras palabras no bastan, tendréis que vérselas con nuestras espadas. ¡Apartaos del camino!' }
    @{ File = '189-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '126%'; Body = '¡Sois un impostor!' }
    @{ File = '271-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '117%'; Body = '¡Quieto ahí! <break time="160ms"/> Di el santo y seña.' }
    @{ File = '289-voz-1'; Voice = 'Lupe'; Language = 'es-US'; Rate = '91%'; Body = 'Qué anillo tan hermoso lleváis. <break time="270ms"/> ¿Por cuánto os desprenderíais de él?' }
    @{ File = '196-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '87%'; Body = 'Otra vez marchan los Señores de la Oscuridad. <break time="280ms"/> Rogué que mi reinado se recordara por la paz. Ahora es Sommerlund quien viene a pedir nuestra ayuda.' }
    @{ File = '196-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '90%'; Body = 'Tomad la Espada del Sol, Lobo Solitario. <break time="290ms"/> Solo un verdadero hijo de Sommerlund puede despertar el poder de esta hoja.' }
    @{ File = '199-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '106%'; Body = '¿Cómo se llega? <break time="200ms"/> Ponga un pie delante del otro, forastero.' }
    @{ File = '202-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '103%'; Body = '¡Estáis vivo, Señor del Kai! <break time="180ms"/> Las pocas noticias que nos llegan del oeste nos tenían en vilo. Venid conmigo.' }
    @{ File = '203-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '96%'; Body = '¿Tenéis hambre? <break time="320ms"/> Quizá os apetezca un poco de queso.' }
    @{ File = '211-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '90%'; Body = '¿El consulado? Sí, claro. Está en la plaza Alin, junto al puerto. <break time="200ms"/> Doblad dos veces a la derecha. La Puerta Roja exige un salvoconducto.' }
    @{ File = '211-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '91%'; Body = 'Pedídselo al capitán de la guardia del puerto. Su atalaya queda al final de la avenida, justo antes del desvío.' }
    @{ File = '217-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '99%'; Body = 'Esta tarde parte una diligencia hacia Port Bax. <break time="210ms"/> Por una corona os diré cómo llegar a la estación.' }
    @{ File = '223-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '92%'; Body = 'No os detendré. Seguid el sendero hasta un roble pequeño. Allí tomad el camino de la izquierda. Es el más corto hacia Port Bax.' }
    @{ File = '224-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '125%'; Body = '¡Tierra a la vista! ¡A babor, por la proa!' }
    @{ File = '224-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '95%'; Body = 'Mannon. Los mercantes la llaman Punta Naufragio. <break time="200ms"/> Demasiados barcos han acabado contra esas rocas. Mirad por el catalejo.' }
    @{ File = '224-voz-3'; Voice = 'Pedro'; Language = 'es-US'; Rate = '122%'; Body = '¡Alarma en cubierta! ¡Preparad las armas!' }
    @{ File = '225-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '96%'; Body = 'La noche está de nuestra parte. Entraremos en el puerto sin que nos vean. <break time="250ms"/> Al amanecer romperemos el cerco.' }
    @{ File = '226-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '94%'; Body = 'Lachlan y sus mercenarios nos exprimen con impuestos. Y al que se atreve a protestar lo encuentran al día siguiente flotando en el puerto.' }
    @{ File = '276-voz-1'; Voice = 'Lupe'; Language = 'es-US'; Rate = '89%'; Body = 'No os fiéis de él, forastero. <break time="260ms"/> A los que pierden les rompe el brazo. A los que ganan, los espera a la salida.' }
    @{ File = '233-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '105%'; Body = 'A mediodía estaremos en Ragadorn. <break time="170ms"/> Por tres coronas vais dentro. Si os quedáis arriba, con una basta.' }
    @{ File = '241-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '103%'; Body = 'Tenéis la lengua muy suelta, forastero. <break time="260ms"/> A ver si sois tan valiente cuando saquéis la daga.' }
    @{ File = '250-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '99%'; Body = '¿Mercader? No veo vuestras mercancías, ni caballo ni carro. <break time="190ms"/> Los mercaderes no llegan a Port Bax a pie. Volved por donde vinisteis.' }
    @{ File = '263-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '103%'; Body = 'Dadle ahora mismo un salvoconducto rojo. <break time="190ms"/> Su misión tiene prioridad.' }
    @{ File = '268-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '94%'; Body = 'Así que sois un Señor del Kai. <break time="340ms"/> Vaya sorpresa.' }
    @{ File = '268-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '87%'; Body = 'Aunque quizá debería decir que lo erais.' }
    @{ File = '167-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '98%'; Body = 'Confieso que no esperaba esa maniobra. Aun así, creo que puedo cerraros el paso con esta pieza.' }
    @{ File = '167-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '101%'; Body = 'Entonces quedamos en empate.' }
    @{ File = '167-voz-3'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '96%'; Body = '¡Habéis encontrado una salida que yo no veía! Cada vez aprendo algo distinto de un caballero del Kai.' }
    @{ File = '195-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '110%'; Body = '¡Preparad las monedas! El paso del puente cuesta una corona por persona.' }
    @{ File = '205-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '98%'; Body = 'Si os falta para la habitación, remediaos en el establo de al lado. Allí podéis acostaros.' }
    @{ File = '243-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '94%'; Body = 'Gracias por luchar a nuestro lado. Hoy todos los que seguimos en pie os debemos algo.' }
    @{ File = '329-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '92%'; Body = 'Habéis ganado limpiamente. La bolsa es vuestra. <break time="230ms"/> Pocas veces me dejan sin respuesta ante este tablero.' }
    @{ File = '160-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '100%'; Body = 'Perdonadme. <break time="170ms"/> No era mi intención alarmaros.' }
    @{ File = '160-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '94%'; Body = 'Kelman me ha mandado a buscar al caballero del Kai para llevarlo al Cetro Verde. Antes de acompañaros al barco, debo saber si sois ese caballero.' }
    @{ File = '168-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '88%'; Body = 'Démosle sepultura aquí, antes de seguir.' }
    @{ File = '168-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '95%'; Body = 'He hecho el camino a Port Bax. <break time="190ms"/> Dadme las riendas. Yo conduciré.' }
    @{ File = '168-voz-3'; Voice = 'Pedro'; Language = 'es-US'; Rate = '101%'; Body = 'Espero que en el próximo pueblo no piensen que fuimos nosotros.' }
    @{ File = '168-voz-4'; Voice = 'Andres'; Language = 'es-MX'; Rate = '94%'; Body = 'Fue un desprendimiento. Eso fue todo.' }
    @{ File = '168-voz-5'; Voice = 'Pedro'; Language = 'es-US'; Rate = '111%'; Body = 'Si preguntan, yo también lo diré. Quien lleva la capa de la Montaña Blanca da su palabra.' }
    @{ File = '273-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '124%'; Body = '¡Alto, señor! ¡Soy Ronan! ¡Vengo de parte del capitán!' }
    @{ File = '342-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '105%'; Body = 'Una corona por la jarra. Dos por una cama. <break time="200ms"/> ¿Qué vais a tomar?' }
    @{ File = '350-voz-1'; Voice = 'Lupe'; Language = 'es-US'; Rate = '119%'; Body = '¡Mirad los estandartes! ¡Ha vuelto el caballero del Kai!' }
    @{ File = '299-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '89%'; Body = 'Come algo, Lobo Solitario. <break time="240ms"/> Tendrás que atravesar el Tarnalin solo. Yo me quedaré aquí y los detendré mientras pueda. <break time="260ms"/> El éxito de tu misión es lo que importa.' }
    @{ File = '300-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '115%'; Body = '¡Levad anclas!' }
    @{ File = '300-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '91%'; Body = 'Alguien nos ha traicionado. El enemigo ya ha puesto en marcha sus planes. <break time="230ms"/> Vos habéis perdido la sorpresa y yo a mi primer oficial. Ojalá la travesía a Durenor sea rápida.' }
    @{ File = '316-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '124%'; Body = '¡Barco a la vista! ¡A estribor, por la proa!' }
    @{ File = '321-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '88%'; Body = 'Tengo que confesaros algo, Señor del Kai. <break time="250ms"/> El fuego destruyó las provisiones. Apenas quedaba para la cena. Hasta Port Bax tendremos que arreglarnos con lo que pesquemos.' }
    @{ File = '347-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '130%'; Body = '¡Allí está el asesino!' }
    @{ File = '348-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '88%'; Body = 'Quizá los dos hayamos mentido sobre quiénes somos. <break time="350ms"/> Viene a dar igual. No vais a vivir lo bastante para saber quién soy.' }
  )
}

if ($Volume -eq 'ls-3') {
  $Lines = @(
    @{ File = '8-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '96%'; Body = 'Dejad que la piel absorba el aceite. En cuanto lo haga, dejaréis de olerlo.' }
    @{ File = '8-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '109%'; Body = '¡Menos mal! <break time="170ms"/> No sé cuánto más habría soportado ese olor.' }
    @{ File = '12-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '96%'; Body = '¿Conocéis la lengua de los bárbaros de los hielos? <break time="230ms"/> Maijávik. Es de las pocas palabras que me sé.' }
    @{ File = '12-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '79%'; Body = 'Terror. <break time="440ms"/> Maijávik significa terror.' }
    @{ File = '19-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '128%'; Body = '¡Allí! ¡He visto algo, estoy seguro!' }
    @{ File = '19-voz-2'; Voice = 'Pedro'; Language = 'es-US'; Rate = '119%'; Body = '¡Allí, en lo alto! ¡Mirad hacia el oeste!' }
    @{ File = '19-voz-3'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '105%'; Body = 'Bárbaros de los hielos. <break time="230ms"/> Si llegan a Ikaya antes que nosotros, estamos perdidos.' }
    @{ File = '160-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '132%'; Body = '¡Por todos los dioses! <break time="150ms"/> ¡Es un Baknar!' }
    @{ File = '273-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '93%'; Body = 'A eso lo llamamos destello de hielo. <break time="250ms"/> Parece que la llanura está a unos pocos kilómetros, pero faltan casi sesenta. Aquí la luz engaña a la vista.' }
    @{ File = '34-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '109%'; Body = '¡La criatura te obedece! ¡Envíala contra Vonotar!' }
    @{ File = '34-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '101%'; Body = 'Átalo ahora, Lobo Solitario.' }
    @{ File = '34-voz-3'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '87%'; Body = 'Quítale las sortijas y los amuletos. Es un maestro de los trucos. Más vale que llegue a Sommerlund sin nada con que escaparse.' }
    @{ File = '34-voz-4'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '104%'; Body = '¡Ah! ¡Aquí está mi cruz!' }
    @{ File = '34-voz-5'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '80%'; Body = 'No necesito el mapa. <break time="230ms"/> Siempre se equivocan. Prefiero fiarme de mi propio sentido de la orientación.' }
    @{ File = '44-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '83%'; Body = 'Sígueme. Desde mi celda llevo más de un año escuchando los ruidos de Ikaya. <break time="260ms"/> Conozco estos pasadizos mejor que Vonotar.' }
    @{ File = '44-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '79%'; Body = 'Son las cocinas.' }
    @{ File = '91-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '96%'; Body = 'Cuando la piel absorbe el aceite, se le va el olor.' }
    @{ File = '119-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '123%'; Body = '¡Ayudadme! ¡No puedo aguantar!' }
    @{ File = '162-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '131%'; Body = '¡Salta, Dyce! ¡Salta!' }
    @{ File = '162-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '130%'; Body = '¡Ayudadme! ¡Ayudadme!' }
    @{ File = '245-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '108%'; Body = '¡Aceite de Baknar! <break time="160ms"/> Aísla del frío y la humedad. Para estos hielos, protege mejor que las pieles.' }
    @{ File = '257-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '120%'; Body = '¡Allí! ¡Estoy seguro de que vi algo!' }
    @{ File = '257-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '125%'; Body = '¡Mirad allí, en lo alto!' }
    @{ File = '257-voz-3'; Voice = 'Pedro'; Language = 'es-US'; Rate = '90%'; Body = 'Son bárbaros de los hielos. <break time="300ms"/> Si llegan a Ikaya antes que nosotros, estamos perdidos.' }
    @{ File = '291-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '105%'; Body = '¡Qué mañana tan clara!' }
    @{ File = '291-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '97%'; Body = 'Si mantenemos el paso, llegaremos a La Roca antes del anochecer.' }
    @{ File = '291-voz-3'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '88%'; Body = 'Acamparemos allí. Nos protegerá si se levanta otra ventisca. <break time="270ms"/> He conocido hombres a los que el viento arrastró kilómetros por no ponerse a cubierto.' }
    @{ File = '56-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '89%'; Body = '¡Por los dioses, un Señor del Kai! <break time="290ms"/> Llevaba tanto tiempo esperando salir de aquí. Jamás imaginé que vendríais vos.' }
    @{ File = '56-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '81%'; Body = 'Me llamo Loi-Kymar. Soy uno de los ancianos del Gremio de Toran.' }
    @{ File = '56-voz-3'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '83%'; Body = 'Vonotar traicionó al Kai para aprender los poderes de la muerte. Cuando fracasó, sus propios amos quisieron matarlo. <break time="330ms"/> Quiso robarme la Cruz del Gremio para refugiarse en Ikaya. Como no sabía manejarla, me obligó a traerlo con amenazas contra mi familia.' }
    @{ File = '56-voz-4'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '79%'; Body = 'Me tiene preso desde entonces. <break time="285ms"/> La Cruz está en el salón del trono. Aún ignora cómo se usa. Mientras siga ignorándolo, tengo alguna posibilidad de salir vivo.' }
    @{ File = '67-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '83%'; Body = '¿Quién anda ahí? <break time="375ms"/> ¿Hay alguien, o ya estoy oyendo voces?' }
    @{ File = '67-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '92%'; Body = '¡Alabados sean los dioses! Soy Tygon, mercader de Ragadorn. Los bárbaros me robaron y me encerraron aquí. Voy a comparecer ante Vonotar. <break time="250ms"/> Si me sacáis de esta celda, haré lo que pueda por ayudaros.' }
    @{ File = '70-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '126%'; Body = '¡Rápido! ¡Recoged todo, tenemos que irnos ya!' }
    @{ File = '70-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '106%'; Body = 'Los Kalkoths nunca cazan solos. Habrá más cerca y huelen la sangre desde muy lejos.' }
    @{ File = '307-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '102%'; Body = 'Son exploradores de un convoy.' }
    @{ File = '307-voz-2'; Voice = 'Pedro'; Language = 'es-US'; Rate = '96%'; Body = 'Las banderas azules son de una caravana de trineos. Probablemente vuelven de la factoría de Ljuk. El convoy debe de estar cerca.' }
    @{ File = '79-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '91%'; Body = 'Estas hierbas deben de venir de las factorías de Ljuk.' }
    @{ File = '79-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '85%'; Body = 'Prueba estas hojas, Lobo Solitario. Te devolverán las fuerzas.' }
    @{ File = '117-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '86%'; Body = 'Es un espejismo. <break time="250ms"/> Aquí el aire está limpio y el horizonte refleja las cosas en el cielo. Eso es Ikaya, sí. Aún hemos de recorrer casi sesenta kilómetros para llegar.' }
    @{ File = '301-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '87%'; Body = 'Estamos en el piso del salón del trono del Brumalmarc.' }
    @{ File = '301-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '83%'; Body = 'Al fondo del pasillo. Ved a esos dos guardias junto a las puertas.' }
    @{ File = '301-voz-3'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '78%'; Body = 'Hemos de pasar antes de que puedan dar la alarma.' }
    @{ File = '301-voz-4'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '90%'; Body = 'Estas hierbas los dejarán sin voz, si conseguimos acercarles el cuenco.' }
    @{ File = '128-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '76%'; Body = '¿Hay alguien ahí?' }
    @{ File = '128-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '91%'; Body = '¡Un señor del Kai! Soy Tyan, comerciante de Ragadorn. Me prendieron en Ljuk y ahora me quieren llevar ante su brujo, Vonotar. <break time="330ms"/> Si me ayudáis a salir de este círculo, os ayudaré en lo que pueda.' }
    @{ File = '141-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '84%'; Body = 'Killean. <break time="310ms"/> El señor de Ragadorn es Killean.' }
    @{ File = '146-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '135%'; Body = '¡Al hielo, ahora! ¡Salta!' }
    @{ File = '151-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '121%'; Body = '¡Muévete, rápido! Los Kalkoths nunca van solos.' }
    @{ File = '157-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '89%'; Body = 'Reconozco las etiquetas. Estas hierbas vienen de Ljuk.' }
    @{ File = '157-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '82%'; Body = 'Come un poco de esta mezcla. Te devolverá las fuerzas.' }
    @{ File = '159-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '80%'; Body = 'Se llama Ragad.' }
    @{ File = '170-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '83%'; Body = 'Os agradezco que me hayáis sacado. Si salimos de aquí, pagaré mi deuda. <break time="260ms"/> Id delante, por favor. La ceguera de la nieve todavía me hace doler los ojos.' }
    @{ File = '173-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '91%'; Body = '¿Quién entra en mi salón sin permiso? ¡Mostraos!' }
    @{ File = '180-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '126%'; Body = '¡Ah! ¡Un Kalkoth!' }
    @{ File = '223-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '119%'; Body = '¡Allí, allí! ¡Juraría que he visto algo!' }
    @{ File = '223-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '120%'; Body = '¡Mirad en lo alto, hacia el oeste!' }
    @{ File = '223-voz-3'; Voice = 'Pedro'; Language = 'es-US'; Rate = '112%'; Body = '¡Bárbaros de los Hielos!' }
    @{ File = '223-voz-4'; Voice = 'Pedro'; Language = 'es-US'; Rate = '91%'; Body = 'Si los hombres de Ikaya reciben aviso antes de que lleguemos, estamos perdidos.' }
    @{ File = '228-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '82%'; Body = 'Ahora, deprisa. Los guardias han caído. <break time="210ms"/> Es nuestra oportunidad.' }
    @{ File = '234-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '85%'; Body = 'En el Ancla Herrumbrosa. <break time="190ms"/> En la posada, claro.' }
    @{ File = '247-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '97%'; Body = '¿Quién se esconde ahí? <break time="230ms"/> ¿Vonotar? Sal de las sombras o lárgate. ¡No me das miedo, traidor!' }
    @{ File = '252-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '120%'; Body = '¡Se acabó tu huida, Vonotar!' }
    @{ File = '252-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '94%'; Body = 'Quítale los anillos y los amuletos. Con ellos a mano, aún podría intentar algún truco antes de que lleguemos a Sommerlund.' }
    @{ File = '252-voz-3'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '105%'; Body = '¡Aquí está! ¡Mi Cruz del Gremio!' }
    @{ File = '252-voz-4'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '87%'; Body = 'Guarda el mapa. Me fío más de mi orientación que de lo que dice el papel.' }
    @{ File = '267-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '88%'; Body = '¿Por qué lleváis esa piedra maldita, señor del Kai? ¿No sabéis lo peligrosa que es?' }
    @{ File = '267-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '108%'; Body = '¡Ah! ¡Arrojadla ahora, antes de que nos alcance su maleficio! <break time="230ms"/> Los Ancianos maldijeron esa piedra. Su belleza solo atrae desgracias.' }
    @{ File = '350-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '91%'; Body = '¿Cómo es que ya estás aquí? <break time="260ms"/> Esperábamos verte dentro de diez días.' }
    @{ File = '350-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '84%'; Body = 'Digamos que, juntos, el Kai y el Gremio sabemos burlar al tiempo.' }
  )
}

if ($Volume -eq 'ls-10') {
  $Lines = @(
    @{ File = '76-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '94%'; Body = '¿De dónde ha venido ese grito? <break time="220ms"/> Aparta la lancha, no veo el agua.' }
    @{ File = '101-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '92%'; Body = 'Fíjate en la corriente. <break time="200ms"/> Ya debe de quedar poco para que el Torg se abra ante nosotros.' }
    @{ File = '217-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '97%'; Body = 'Un boticario de Humbold me cambiaría media tienda por un cuerno así. <break time="210ms"/> Quédate tú con éste.' }
    @{ File = '231-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '101%'; Body = 'Ven a la cabaña del borde. <break time="160ms"/> Si han dejado una lancha, será bajo este techo.' }
    @{ File = '231-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '106%'; Body = 'Sujeta la proa por debajo. <break time="170ms"/> Voy a darle la vuelta.' }
    @{ File = '231-voz-3'; Voice = 'Andres'; Language = 'es-MX'; Rate = '91%'; Body = 'Hace años usábamos estos remos para evitar a los guardias. <break time="260ms"/> Si alguno me viera compartirlos contigo, no lo creería.' }
    @{ File = '240-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '83%'; Body = 'No tires más del bote. <break time="260ms"/> ¿Ves esos reflejos entre las cañas? Podría ser un Gorodon.' }
    @{ File = '311-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '93%'; Body = 'Me has despertado de un golpe. <break time="150ms"/> Espera, oigo agua detrás de nosotros.' }
    @{ File = '51-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '94%'; Body = 'El guardia ya se ha ido. <break time="230ms"/> Acércate al fuego y cuéntame por qué has venido a buscarme.' }
    @{ File = '79-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '84%'; Body = 'Ya puedo respirar. <break time="320ms"/> Creí que nadie volvería a pasar por esta zanja.' }
    @{ File = '79-voz-2'; Voice = 'Pedro'; Language = 'es-US'; Rate = '92%'; Body = 'Mira, me dieron esto al volver de Luomi. <break time="210ms"/> Llévatelo. Quiero que recuerdes lo que hiciste aquí.' }
    @{ File = '92-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '89%'; Body = 'Me pides que lo arriesgue todo y lo sabes. <break time="260ms"/> Pero he oído lo suficiente para entender qué ocurrirá si nadie te ayuda. Iré contigo.' }
    @{ File = '92-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '96%'; Body = 'Reúne tus cosas mientras aviso de que salimos. <break time="170ms"/> Cuanto antes crucemos esos caminos, mejor.' }
    @{ File = '105-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '108%'; Body = 'El rey me manda a buscar reservas. <break time="180ms"/> En el puente apenas queda una línea. Si tu príncipe dispone de hombres, éste es el momento de enviarlos.' }
    @{ File = '105-voz-2'; Voice = 'Pedro'; Language = 'es-US'; Rate = '91%'; Body = 'Ya veo. <break time="260ms"/> Si también lo necesitan en la colina, tendré que reunir a quien pueda aquí abajo.' }
    @{ File = '111-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '113%'; Body = '¡Ha esquivado el disparo! <break time="150ms"/> ¡Sujetadlo de una vez!' }
    @{ File = '115-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '111%'; Body = '¡Estoy aquí! <break time="130ms"/> ¡No os dejaré pasar!' }
    @{ File = '148-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '115%'; Body = '¡Las primeras filas, al puente! <break time="145ms"/> ¡Cubrid a quienes van delante!' }
    @{ File = '148-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '114%'; Body = '¡Ahora, por la abertura! <break time="130ms"/> ¡Que nadie se quede atrás!' }
    @{ File = '152-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '107%'; Body = '¡Dejad las jarras y cerradle el paso!' }
    @{ File = '190-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '106%'; Body = '¡Quieto ahí! <break time="240ms"/> Di la contraseña antes de dar otro paso.' }
    @{ File = '202-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '116%'; Body = '¡Cuidado, viene otro por los pinos!' }
    @{ File = '227-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '113%'; Body = '¡Es de los nuestros! <break time="170ms"/> Alzad los escudos, hay que sacarlo de la línea de tiro.' }
    @{ File = '282-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '91%'; Body = 'Sigue este sendero. <break time="200ms"/> Si el arroyo guarda el rumbo, veremos las viejas casas antes de que el sol esté alto.' }
    @{ File = '287-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '97%'; Body = 'Eso era lo que necesitaba oír. <break time="240ms"/> Ya puedes bajar la ballesta.' }
    @{ File = '287-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '92%'; Body = 'Yo te guiaré desde aquí. <break time="200ms"/> Llévate este paño sobre los ojos. Si el barón te prende, no sabrás indicarle por dónde entramos.' }
    @{ File = '288-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '116%'; Body = '¡Al puente con los heridos! <break time="180ms"/> ¡Nosotros cubrimos la salida!' }
    @{ File = '316-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '122%'; Body = '¡Por ahí, acaba de dejar la zanja!' }
    @{ File = '316-voz-2'; Voice = 'Pedro'; Language = 'es-US'; Rate = '109%'; Body = '¡Alto en el camino! <break time="200ms"/> ¡Da la contraseña y deja que te veamos las manos!' }
    @{ File = '329-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '81%'; Body = 'Quédate donde pueda verte. <break time="300ms"/> Algo se ha acercado sin pisar el sendero.' }
    @{ File = '329-voz-2'; Voice = 'Andres'; Language = 'es-MX'; Rate = '96%'; Body = 'Mira los pinos bajos. <break time="220ms"/> Se ha movido una rama.' }
    @{ File = '347-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '116%'; Body = '¡La contraseña es falsa! <break time="140ms"/> ¡Tocad la alarma!' }
    @{ File = '347-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '113%'; Body = '¡Arqueros al parapeto, soltad las cuerdas a mi señal!' }
    @{ File = '263-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '96%'; Body = 'Desde esta piedra alzo mi ruego. <break time="250ms"/> Danos tu fuerza para quebrar a quienes marchan contra nosotros.' }
    @{ File = '263-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '107%'; Body = '¡Tagazin, el umbral está abierto! <break time="210ms"/> ¡Cruza la bruma y muéstrate ante nosotros!' }
    @{ File = '116-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '78%'; Body = '¿Qué asunto merece que me arranques de mi dominio?' }
    @{ File = '147-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '91%'; Body = 'Esa flecha no te servirá. <break time="240ms"/> Depón el arco y aún podrás salir con vida.' }
    @{ File = '174-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '84%'; Body = 'Quieto. <break time="320ms"/> Entrégate ahora y te dejaré salir con vida.' }
    @{ File = '41-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '109%'; Body = '¡No me abandones ahora! <break time="150ms"/> ¡Aparta a este intruso de mí!' }
  )
}

if ($Volume -eq 'ls-11') {
  $Lines = @(
    @{ File = '40-voz-1'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '78%'; Body = '¿De veras te atreves a quedarte? <break time="240ms"/> Hasta las piedras tiemblan cuando me oyen llegar.' }
    @{ File = '40-voz-2'; Voice = 'Sergio'; Language = 'es-ES'; Rate = '83%'; Body = 'Ya has tenido tu ocasión de huir. <break time="260ms"/> Acércate, Lorkon. Oigamos cuánto tarda el bosque en callar.' }
    @{ File = '144-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '91%'; Body = 'Mira a tu alrededor. <break time="240ms"/> Esta noche volvemos a casa gracias a ti. Deja que mi gente te dé las gracias.' }
    @{ File = '144-voz-2'; Voice = 'Pedro'; Language = 'es-US'; Rate = '88%'; Body = 'Reconozco esa empuñadura. <break time="280ms"/> La forjó mi familia. Me alegra que la hayas encontrado, pero me toca llevarla de vuelta a la cámara. Es la promesa que hacemos al recibir el mando.' }
    @{ File = '232-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '93%'; Body = 'Ven, baja a nuestro lado. <break time="230ms"/> Ya podemos caminar por Tolakos sin miedo. Cuando mi gente cuente lo ocurrido, recordará quién nos abrió el camino.' }
  )
}

foreach ($Line in $Lines) {
  $Destination = Join-Path $Output ($Line.File + '.mp3')
  if ((Test-Path -LiteralPath $Destination) -and -not $Replace) { continue }
  $InputPath = Join-Path $Drafts ($Line.File + '.ssml')
  $Temporary = Join-Path $Drafts ($Line.File + '.mp3')
  $Markup = '<speak><prosody rate="' + $Line.Rate + '">' + $Line.Body + '</prosody></speak>'
  [IO.File]::WriteAllText($InputPath, $Markup, [Text.UTF8Encoding]::new($false))
  $PreviousEncoding = $env:AWS_CLI_FILE_ENCODING
  $env:AWS_CLI_FILE_ENCODING = 'UTF-8'
  try {
    & aws polly synthesize-speech --profile $Profile --region $Region --engine neural --voice-id $Line.Voice --language-code $Line.Language --text-type ssml --text "file://$InputPath" --output-format mp3 --sample-rate 24000 --no-cli-pager --output text $Temporary
    if ($LASTEXITCODE -ne 0 -or !(Test-Path -LiteralPath $Temporary) -or (Get-Item -LiteralPath $Temporary).Length -lt 2000) {
      throw "No se generó $($Line.File)."
    }
    Copy-Item -LiteralPath $Temporary -Destination $Destination
  } finally {
    $env:AWS_CLI_FILE_ENCODING = $PreviousEncoding
  }
}
