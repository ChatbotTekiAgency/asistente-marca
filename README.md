# Asistente de Marca de TekiAgency

Aplicación privada para gestionar marcas, importar publicaciones públicas, comparar competidores y referentes, consultar datos con Claude y preparar ideas de contenido. Usa Next.js, PostgreSQL en Neon, Drizzle, Apify y Anthropic. Las fechas y cuotas de uso se interpretan en hora de Bogotá.

[Aplicación en producción](https://asistente-marca.vercel.app)

## Acceso y cuentas

Entra por /acceso con la clave de acceso y elige una cuenta en el encabezado. Chat es la página inicial. La cuenta activa determina los datos que se muestran y los perfiles sobre los que puedes operar.

En Analítica, **Agregar cuenta de Instagram** registra una marca con su usuario o enlace público. **Eliminar cuenta activa**, debajo del selector superior, pide confirmación y retira la cuenta de la lista. Se conservan sus publicaciones, capturas y demás datos. Si hay otra cuenta disponible, pasa a ser la activa.

## Redes, perfiles y capturas

Instagram, Facebook, TikTok, LinkedIn y X comparten el selector de redes en Analítica e Inspiración. Al elegir una red con perfil vinculado, la aplicación indica el vínculo y muestra el enlace guardado para editarlo. Si la red está libre, aparece el formulario para vincularla.

- **Analítica** reúne los perfiles propios de la cuenta activa. Las publicaciones se consultan por red y perfil, con filtros de fechas y formato. Cada perfil con publicaciones tiene indicadores, distribución por formato y actividad mensual. Instagram también incluye ranking por Me gusta.
- **Inspiración** distingue competidores de referentes. En **Publicaciones y redes** puedes vincular varios perfiles a la misma marca externa o asignarle un perfil existente con su historial. Cada perfil vinculado tiene su propio informe dentro de la ficha. Las comparaciones se consultan por red y usan las métricas disponibles para cada perfil.
- **Traer publicaciones** inicia una corrida manual para el perfil seleccionado. Se admiten de 1 a 100 resultados. La cantidad inicial es 50 para Instagram y 5 para las demás redes. Apify puede devolver menos publicaciones según lo que encuentre y el límite de la corrida.
- **Instagram en Inspiración** admite importar un JSON de Apify y reanudar el seguimiento de una corrida desde la ficha.

En producción, el tope por corrida es USD 0,25 para Instagram y Facebook y USD 0,50 para TikTok, LinkedIn y X. LinkedIn admite páginas empresariales públicas. Un cambio de usuario en un perfil externo de Facebook, TikTok, LinkedIn o X conserva el perfil anterior con sus publicaciones. Si un perfil de Instagram ya tiene publicaciones, registra un usuario distinto como una cuenta aparte para mantener separado el historial.

## Analítica por cuenta y red

Para consultar un perfil propio, elige la cuenta en el encabezado y la red en Analítica. Si hay varios perfiles en esa red, selecciona el que quieres consultar. Para un competidor o referente, abre **Publicaciones y redes** en su ficha de Inspiración y elige la red.

El informe muestra el número de publicaciones, las fechas de la primera y la última publicación de la selección, la distribución por formato y la actividad mensual. Los indicadores usan los datos guardados de Me gusta o reacciones, comentarios o respuestas, compartidos, reproducciones y guardados, según la red. También muestran la mediana de engagement y, en los informes de perfiles sociales, el último dato de seguidores cuando está disponible. Cada indicador de publicaciones informa su cobertura.

En Analítica, los filtros de fecha y formato recalculan los indicadores, los gráficos y el listado del perfil seleccionado. El informe usa toda la selección y la tabla de Facebook, TikTok, LinkedIn y X muestra hasta las 100 publicaciones más recientes. Los gráficos y los indicadores usan la última captura de cada publicación. Los valores ausentes quedan fuera de los cálculos y los ceros registrados se conservan. Las comparaciones se hacen dentro de una misma plataforma.

En **Inspiración → Comparar rendimiento**, elige una red y un intervalo. La comparación muestra rendimiento por cuenta, publicaciones por mes y por formato, y publicaciones destacadas. Facebook, TikTok, LinkedIn y X incluyen los perfiles vinculados aunque todavía no tengan capturas. La tabla indica la cobertura de las medianas y muestra los datos ausentes como **Sin datos**. Los comentarios y guardados que falten en capturas anteriores pueden aparecer tras una nueva captura manual.

El engagement se calcula como Me gusta o reacciones ÷ seguidores × 100 cuando ambos valores vienen de la misma captura y el número de seguidores es mayor que cero. La captura propia de Instagram consulta los seguidores públicos del perfil en Apify. Las reproducciones y el alcance corresponden a métricas distintas. Si falta el alcance, la aplicación lo indica cuando corresponde. Los medios importados se conservan como enlaces al origen.

## Marca, Chat, Ideas y Configuración

- **Marca** guarda la identidad, audiencia, tono, objetivos e identidad visual de cada cuenta. Hay un pilar fijo por canal con tres campos: cómo habla la marca, qué publica y qué evita. Los canales de estrategia son Instagram, Facebook, TikTok, LinkedIn, X y WhatsApp. WhatsApp se usa en la estrategia y en las ideas de contenido.
- **Chat** guarda conversaciones por cuenta. Claude consulta publicaciones, métricas, perfiles y referentes registrados para la cuenta activa. Las consultas compatibles de Instagram pueden mostrar gráficos.
- **Ideas** genera de una a cinco propuestas según la configuración y permite indicar la red. Usa el perfil de marca, su pilar y el contenido disponible. Las otras redes aportan contexto editorial y las evidencias de publicaciones citables se gestionan desde Instagram. En el banco puedes buscar, editar, aprobar, descartar y evaluar ideas.
- **Configuración** permite ajustar el modelo, tokens, cuotas, tiempos, cantidades, tarifas estimadas y presupuestos de Chat e Ideas. Los cambios se guardan en Neon y se aplican a las solicitudes posteriores. Ideas muestra el presupuesto estimado antes de la confirmación.

## Desarrollo y operación

Usa Node.js 24. Ejecuta npm ci y configura .env.local con una base Neon de desarrollo. Inicia la aplicación con npm run dev y abre /acceso. Las comprobaciones del proyecto son npm test, npm run lint, npx tsc --noEmit y npm run build.

La configuración de acceso y datos usa DATABASE_URL, ACCESS_KEY, SESSION_SECRET, ENCRYPTION_KEY y CRON_SECRET. Los módulos de IA de producción usan Anthropic mediante ANTHROPIC_API_KEY y ANTHROPIC_MODEL. La captura manual usa APIFY_TOKEN, APIFY_COMPETIDORES_HABILITADO y APIFY_COMPETIDORES_MAX_USD. Mantén las credenciales en las variables privadas del servidor.

Las migraciones se versionan en drizzle/. Aplica las pendientes con npm run db:migrate después de verificar el destino de DATABASE_URL. GET /api/health comprueba la conexión con PostgreSQL.

## Producción

El esquema incluye las migraciones de Drizzle desde 0000 hasta 0021. La 0021 agrega campos opcionales de comentarios y guardados a las capturas de redes sociales.

En producción se verificaron los informes con datos guardados de Facebook y TikTok de MundoYamaha, LinkedIn de btodigital, X de Símbolo Agencia Digital e Instagram de 20S Agencia. Un filtro de un día para Facebook devolvió una publicación en el resumen y en la tabla. La verificación incluyó la vista móvil. Pasaron las 38 pruebas, ESLint, TypeScript y la compilación.

[Despliegue de Vercel](https://vercel.com/teki-agency1/asistente-marca/Gk51MyBU3CMjViXc9hZcHJDZU6Rz)

[Verificación de GitHub Actions](https://github.com/ChatbotTekiAgency/asistente-marca/actions/runs/48676583612)
