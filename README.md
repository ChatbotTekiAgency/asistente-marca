# Asistente de Marca de TekiAgency

Aplicación privada para gestionar marcas, importar publicaciones públicas, comparar competidores y referentes, consultar datos con Claude y preparar ideas de contenido. Usa Next.js, PostgreSQL en Neon, Drizzle, Apify y Anthropic. Las fechas y cuotas de uso se interpretan en hora de Bogotá.

[Aplicación en producción](https://asistente-marca.vercel.app)

## Acceso y cuentas

Entra por /acceso con la clave de acceso y elige una cuenta en el encabezado. Chat es la página inicial. La cuenta activa determina los datos que se muestran y los perfiles sobre los que puedes operar.

En Analítica, **Agregar cuenta de Instagram** registra una marca con su usuario o enlace público. **Eliminar cuenta activa**, debajo del selector superior, pide confirmación y borra permanentemente la cuenta y sus datos en Neon, incluidos los perfiles vinculados, las publicaciones, las capturas, las conversaciones y las ideas. Si hay otra cuenta disponible, pasa a ser la activa.

## Redes, perfiles y capturas

Instagram, Facebook, TikTok, LinkedIn y X comparten el selector de redes en Analítica e Inspiración. Al elegir una red con perfil vinculado, la aplicación indica el vínculo y muestra el enlace guardado para editarlo. Si la red está libre, aparece el formulario para vincularla.

- **Analítica** reúne los perfiles propios de la cuenta activa. Las publicaciones se consultan por red y perfil, con filtros de fechas y formato. Cada perfil con publicaciones tiene indicadores, distribución por formato y actividad mensual. **Mejores publicaciones** muestra hasta cinco publicaciones por Me gusta o reacciones en cada red.
- **Inspiración** distingue competidores de referentes. En **Publicaciones y redes** puedes vincular varios perfiles a la misma marca externa o asignarle un perfil existente con su historial. La ficha muestra el informe y hasta cinco **Mejores publicaciones** del perfil y la red seleccionados. El ranking usa los Me gusta o las reacciones de la última captura de cada publicación.
- **Traer publicaciones** inicia una corrida manual para el perfil seleccionado. Se admiten de 1 a 100 resultados. La cantidad inicial es 50 para Instagram y 5 para las demás redes. Apify puede devolver menos publicaciones según lo que encuentre y el límite de la corrida.
- **Instagram en Inspiración** admite importar un JSON de Apify y reanudar el seguimiento de una corrida desde la ficha.

En producción, el tope por corrida es USD 0,25 para Instagram y Facebook y USD 0,50 para TikTok, LinkedIn y X. LinkedIn admite páginas empresariales públicas. Un cambio de usuario en un perfil externo de Facebook, TikTok, LinkedIn o X conserva el perfil anterior con sus publicaciones. Si un perfil de Instagram ya tiene publicaciones, registra un usuario distinto como una cuenta aparte para mantener separado el historial.

## Analítica por cuenta y red

Para consultar un perfil propio, elige la cuenta en el encabezado y la red en Analítica. Si hay varios perfiles en esa red, selecciona el que quieres consultar. Para un competidor o referente, abre **Publicaciones y redes** en su ficha de Inspiración y elige la red.

El informe muestra el número de publicaciones, las fechas de la primera y la última publicación del período, la distribución por formato y la actividad mensual. En los filtros, tablas y gráficos, **Post** identifica una publicación de una sola diapositiva y **Carrusel** una de varias diapositivas. Los videos y reels tienen su propio formato.

En Analítica, los filtros de fecha y formato recalculan los indicadores, los gráficos y el listado del perfil seleccionado. El informe usa toda la selección y la tabla de Facebook, TikTok, LinkedIn y X muestra hasta las 100 publicaciones más recientes. Los gráficos y los indicadores usan la última captura de cada publicación. Los valores ausentes quedan fuera de los cálculos y los ceros registrados se conservan. Las comparaciones se hacen dentro de una misma plataforma.

### Métricas por red

- **Instagram** muestra Me gusta, comentarios y reproducciones. La captura de la cuenta propia consulta los seguidores públicos para calcular el engagement por publicación.
- **Facebook** captura reacciones, comentarios y compartidos.
- **TikTok** captura Me gusta, comentarios, compartidos, reproducciones, guardados y seguidores.
- **LinkedIn** captura reacciones, comentarios, compartidos y seguidores de páginas empresariales públicas.
- **X** captura Me gusta, respuestas, republicaciones y seguidores.

El engagement se calcula como Me gusta o reacciones ÷ seguidores × 100 cuando ambos valores vienen de la misma captura y el número de seguidores es mayor que cero. Los datos se muestran cuando la captura los incluye. Los comentarios y guardados ausentes en capturas anteriores pueden aparecer tras una nueva captura manual. El alcance permanece sin datos cuando la fuente no lo proporciona. Los medios importados conservan sus enlaces de origen.

## Comparación en Inspiración

Abre **Inspiración → Comparar competidores**, elige la red y aplica un intervalo de fechas. El informe compara la cuenta propia con sus competidores dentro de la red elegida. Incluye un gráfico de rendimiento por cuenta, gráficos por mes y formato y publicaciones destacadas por Me gusta o reacciones. La pestaña **Referentes** conserva las fichas de inspiración.

En Instagram puedes elegir qué competidores comparar. En Facebook, TikTok, LinkedIn y X se incluyen los perfiles vinculados a la cuenta propia o a un competidor, incluso si todavía no tienen capturas. La tabla muestra medianas con su cobertura, el último dato observado de seguidores y la mediana de engagement cuando hay datos. Un cero registrado se muestra como cero y un dato ausente se indica como **Sin datos**.

## Marca, Chat, Ideas y Configuración

- **Marca** guarda la identidad, audiencia, tono, objetivos e identidad visual de cada cuenta. Hay un pilar fijo por canal con tres campos: cómo habla la marca, qué publica y qué evita. Los canales de estrategia son Instagram, Facebook, TikTok, LinkedIn, X y WhatsApp. WhatsApp se usa en la estrategia y en las ideas de contenido.
- **Chat** guarda conversaciones por cuenta. **Eliminar conversación** borra definitivamente el chat seleccionado y todos sus mensajes tras confirmar. Claude consulta publicaciones, métricas, perfiles y referentes registrados para la cuenta activa. Las consultas compatibles de Instagram pueden mostrar gráficos.
- **Ideas** genera de una a cinco propuestas según la configuración y permite indicar la red. Usa el perfil de marca, su pilar y el contenido disponible. Las otras redes aportan contexto editorial y las evidencias de publicaciones citables se gestionan desde Instagram. En el banco puedes buscar, editar, aprobar, descartar y evaluar ideas.
- **Configuración** permite ajustar el modelo, tokens, cuotas, tiempos, cantidades, tarifas estimadas y presupuestos de Chat e Ideas. Los cambios se guardan en Neon y se aplican a las solicitudes posteriores. Ideas muestra el presupuesto estimado antes de la confirmación.

## Desarrollo y operación

Usa Node.js 24. Ejecuta npm ci y configura .env.local con una base Neon de desarrollo. Inicia la aplicación con npm run dev y abre /acceso. Las comprobaciones del proyecto son npm test, npm run lint, npx tsc --noEmit y npm run build.

La configuración de acceso y datos usa DATABASE_URL, ACCESS_KEY, SESSION_SECRET, ENCRYPTION_KEY y CRON_SECRET. ADMIN_ACTION_PASSWORD inicia la contraseña administrativa para **Agregar cuenta de Instagram** y **Configuración de IA**. Configuración de IA se desbloquea por 15 minutos y permite cambiar la contraseña tras confirmar la actual. La contraseña actualizada se guarda como hash en Neon y se usa en las dos acciones.

Los módulos de IA de producción usan Anthropic mediante ANTHROPIC_API_KEY y ANTHROPIC_MODEL. La captura manual usa APIFY_TOKEN, APIFY_COMPETIDORES_HABILITADO y APIFY_COMPETIDORES_MAX_USD. Mantén las credenciales en las variables privadas del servidor.

Las migraciones se versionan en drizzle/. Aplica las pendientes con npm run db:migrate después de verificar el destino de DATABASE_URL. GET /api/health comprueba la conexión con PostgreSQL.

## Producción

El esquema de Drizzle incluye las migraciones desde 0000 hasta 0023. La 0021 agregó campos opcionales para comentarios y guardados a las capturas de redes sociales. La 0022 crea la tabla para la contraseña administrativa actualizada. La 0023 habilita el borrado en cascada de los datos de una cuenta.

Se verificó la comparación con publicaciones guardadas en Instagram, Facebook, LinkedIn y X para TekiAgency, y en Instagram, Facebook y TikTok para Mundo Yamaha. Pasaron las 39 pruebas, ESLint, la comprobación de tipos y la compilación de Vercel.

[Despliegue de Vercel](https://vercel.com/teki-agency1/asistente-marca/FPK7a4iw69MohN67kqjKLcLBH6Nu)
