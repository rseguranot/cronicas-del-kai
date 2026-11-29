param(
  [string]$Profile = 'personal',
  [string]$Region = 'us-east-1',
  [switch]$Replace
)

$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$Output = Join-Path $Root 'media/scenes/ls-1'
$Drafts = Join-Path $Root '.private/voice-scripts'
New-Item -ItemType Directory -Path $Output, $Drafts -Force | Out-Null

$Lines = @(
  @{ File = '24-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '125%'; Body = '¡Salta del pescante! ¡Nos han tendido una emboscada!' }
  @{ File = '82-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '100%'; Body = 'La línea no aguantará. <break time="220ms"/> Lleva mi aviso al Rey. La ayuda que necesitamos está en Durenor. Monta en mi caballo y no pares hasta llegar a la capital.' }
  @{ File = '88-voz-1'; Voice = 'Pedro'; Language = 'es-US'; Rate = '84%'; Body = 'Señor, por favor... <break time="380ms"/> El brazo ya no me responde. ¿Podéis hacer algo?' }
  @{ File = '136-voz-1'; Voice = 'Andres'; Language = 'es-MX'; Rate = '102%'; Body = '¡Pegados al suelo! <break time="160ms"/> Que nadie se mueva hasta mi señal.' }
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
