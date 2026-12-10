# Asistente de marca de TekiAgency

Aplicación privada para gestionar marcas, consultar publicaciones de Instagram, Facebook, TikTok, LinkedIn y X, comparar competidores y referentes y preparar ideas de contenido. Usa Next.js App Router, PostgreSQL en Neon, Drizzle y la API de Anthropic. Vercel aloja el despliegue. Las fechas, ventanas de publicación y cuotas diarias se interpretan en hora de Bogotá.

## Guía de uso

Entra por `/acceso` con la clave de acceso y elige una cuenta en el encabezado. Chat es la sección de entrada. La selección de cuenta se guarda en una cookie y determina qué datos lee o modifica cada módulo. La clave y la firma de sesión se configuran en el servidor. **Eliminar cuenta activa** retira la cuenta del selector después de confirmar y conserva sus publicaciones y datos históricos.

| Sección | Qué permite hacer |
| --- | --- |
| **Analítica** | Registra una cuenta de Instagram por usuario o enlace, selecciónala desde el encabezado y vincula sus perfiles de otras redes. Puedes filtrar por red, perfil, fechas y formato. Instagram ofrece actividad mensual, comparaciones por formato y ranking por Me gusta. Las tablas usan la última captura disponible. |
| **Marca** | Editar el perfil por cuenta, incluidos posicionamiento, audiencia, tono, un pilar fijo por red con tres campos (cómo habla, qué publica y qué evita) para Instagram, Facebook, TikTok, LinkedIn, X y WhatsApp y lineamientos de identidad visual. La edición comprueba la revisión antes de guardar para proteger cambios concurrentes. |
| **Inspiración** | Usa las pestañas Competidores e Inspiración para registrar, reclasificar o desactivar cuentas, consultar publicaciones y compararlas con la cuenta propia para el mismo período. Dentro de **Publicaciones y redes** puedes vincular varios perfiles a un competidor o referente. Instagram permite importar un archivo y reanudar el seguimiento de una corrida desde la ficha. Las demás redes permiten la captura manual desde su perfil vinculado. |
| **Ideas** | Generar entre una y cinco propuestas según el límite configurado, y elegir el canal cuando la propuesta lo requiera. El generador usa el perfil, el pilar del canal, el rendimiento, los competidores y los referentes disponibles. Las publicaciones de otras redes aportan contexto editorial. Las evidencias de publicaciones citables se gestionan desde Instagram. En el banco se pueden buscar, editar, aprobar, descartar y evaluar las ideas. Los cambios de evaluación conservan historial. |
| **Chat** | Crear conversaciones por cuenta y preguntar a Claude por la marca y sus publicaciones. Las herramientas consultan publicaciones, métricas y perfiles vinculados de la cuenta activa y distinguen competidores de referentes. Los resultados se identifican por plataforma. Las consultas compatibles de Instagram pueden incluir gráficos. |
| **Configuración de IA** | Ajustar por módulo el modelo, tokens, tiempos, cuotas, cantidades y tarifas de estimación. Incluye presupuesto de Chat e Ideas y volumen de contexto del generador de Ideas. |

La configuración se guarda en Neon y se aplica a todas las cuentas en las próximas solicitudes. Vercel aporta los valores iniciales y conserva los secretos. La tarifa de cada modelo es un valor de estimación editable y el costo final depende de lo que facture el proveedor. Para habilitar un tope estimado en Chat, configura su presupuesto y ambas tarifas.

Las cuotas y los presupuestos se calculan en el servidor. Ideas muestra una estimación antes de confirmar la generación. Los resultados históricos simulados conservan su etiqueta y los proveedores simulados se reservan para pruebas locales. Los módulos activos de IA de Vercel usan Anthropic como único proveedor permitido.

Cada captura de Instagram se inicia manualmente y tiene un tope de USD 0,25 por corrida. Apify puede devolver menos publicaciones que las solicitadas si el perfil tiene menos contenido público o alcanza el tope. Para la cuenta propia, mantén Analítica abierta hasta recibir el resumen. La ingesta actualiza publicaciones ya conocidas y guarda una nueva captura de métricas sin borrar el historial.

## Perfiles y capturas multicanal

En Analítica, vincula las redes adicionales a la marca activa mediante la URL pública del perfil. Para MundoYamaha se reutiliza la cuenta existente. Selecciona de 1 a 100 publicaciones y pulsa **Traer publicaciones** para ejecutar una corrida manual. La cantidad inicial es 50 para Instagram y 5 para las demás redes. En Inspiración abre **Publicaciones y redes** en la ficha de un competidor o referente para añadir sus perfiles o vincular uno ya importado. Los perfiles comparten la clasificación de su marca externa y conservan sus capturas. En Marca puedes consultar los perfiles propios vinculados. El tope por corrida mostrado en el formulario es USD 0,25 para Instagram y Facebook y USD 0,50 para TikTok, LinkedIn y X.

Instagram es una opción del mismo selector de redes que Facebook, TikTok, LinkedIn y X. La pestaña de un perfil vinculado muestra su URL editable y sus métricas disponibles. Las comparaciones siguen la red seleccionada. Instagram conserva su historial en sus tablas originales. La migración `0018` vincula los perfiles históricos a la marca y añade las tablas de perfiles, publicaciones, métricas y corridas para las demás redes. La migración `0019` vincula perfiles sociales externos con su competidor o referente dentro de la cuenta activa. Las publicaciones y las capturas existentes conservan su perfil. Los recursos guardados son enlaces al medio de origen. Chat puede consultar publicaciones de otras redes e Ideas puede usar muestras como contexto editorial.

Los actores predeterminados son `apify/facebook-posts-scraper`, `clockworks/tiktok-scraper`, `headofactors/linkedin-company-posts-scraper` y `apidojo/twitter-scraper-lite`. LinkedIn admite páginas empresariales públicas. Las capturas se inician desde la ficha de cada perfil.

## Cobertura y metodología de métricas

Al pulsar **Traer publicaciones** para la cuenta propia de Instagram, Apify consulta las publicaciones y, en paralelo, los detalles del perfil. La captura guarda el recuento de seguidores únicamente si corresponde al perfil solicitado. Con el presupuesto de USD 0,25, el tope se reparte entre publicaciones (USD 0,20) y perfil (USD 0,05). Una consulta de perfil sin resultado válido deja disponible la importación de publicaciones. Las capturas anteriores conservan sus valores.

Engagement por seguidores = Me gusta ÷ seguidores × 100. Ambos valores deben pertenecer a la última captura de la misma publicación y los seguidores deben ser mayores que cero. Es una tasa basada en los Me gusta o reacciones disponibles según la plataforma. Las comparaciones se hacen dentro de una misma red y con unidades compatibles. El alcance representa cuentas únicas alcanzadas y solo se muestra cuando la fuente lo suministra. Las reproducciones pueden incluir repeticiones y se muestran como una métrica independiente. Un cero capturado se conserva y un dato ausente se muestra como «Sin datos».

Los datos históricos pueden carecer de seguidores y alcance. Una captura nueva de Instagram puede registrar seguidores con el detalle público del perfil. Para obtener alcance hace falta una fuente autorizada de Insights de la cuenta. Las capturas verificadas en producción muestran «No disponible» en alcance.

Fuentes: [entrada del actor de Apify](https://apify.com/apify/instagram-scraper/input-schema), [metodologías de engagement](https://blog.hootsuite.com/calculate-engagement-rate/) y [definiciones de métricas](https://developer.hootsuite.com/analytics/concepts/metrics/).

## Instalación y comprobaciones

Usa Node.js 24 y ejecuta `npm ci`. Coloca las variables para desarrollo en `.env.local`, con una base Neon separada. Ejecuta `npm run dev` y abre `/acceso`. Mantén la clave de Anthropic, la URL de PostgreSQL y los secretos de acceso en variables privadas del servidor.

```sh
npm test
npm run lint
npx tsc --noEmit
npm run build
```

Las pruebas automatizadas usan PostgreSQL efímero y transportes simulados. Cubren, entre otros flujos, migraciones, aislamiento por cuenta, cuotas, referencias, caché, idempotencia y límites de los proveedores.

## Configuración del servidor

| Área | Variables |
| --- | --- |
| Base y acceso | `DATABASE_URL`, `ACCESS_KEY`, `SESSION_SECRET`, `ENCRYPTION_KEY` y `CRON_SECRET`. Acceso, sesión y cron exigen al menos 32 caracteres para sus respectivas claves. |
| Claude | `ANTHROPIC_API_KEY` y `ANTHROPIC_MODEL`. Fija `AI_PROVIDER` e `IDEAS_PROVIDER` en `anthropic` en Vercel. |
| Chat | `AI_DAILY_REQUEST_LIMIT` (20 solicitudes por cuenta y día por defecto). |
| Ideas | `IDEAS_ANTHROPIC_MODEL` puede sobrescribir el modelo general. Obligatorios: `IDEAS_MAX_COST_USD`, `IDEAS_INPUT_USD_PER_MTOK` y `IDEAS_OUTPUT_USD_PER_MTOK`. Ajustes: `IDEAS_MAX_DAILY_GENERATIONS`, `IDEAS_MAX_PER_REQUEST`, `IDEAS_MAX_INPUT_TOKENS` y `IDEAS_MAX_OUTPUT_TOKENS`. |
| Capturas manuales | `APIFY_TOKEN` y `APIFY_COMPETIDORES_HABILITADO=true` habilitan Apify. `APIFY_COMPETIDORES_MAX_USD` configura el límite de Instagram y Facebook, con máximo de USD 0,25. TikTok, LinkedIn y X usan USD 0,50. Puedes sustituir los actores compatibles con `APIFY_ACTOR_FACEBOOK`, `APIFY_ACTOR_TIKTOK`, `APIFY_ACTOR_LINKEDIN` y `APIFY_ACTOR_X`. |

Los valores de tarifas expresan USD por millón de tokens. El costo real depende del proveedor, el modelo y el uso reportado. Si se cambia de modelo, revisa tanto las tarifas como los límites de entrada y salida.

## Datos y despliegue

- Versiona las migraciones en `drizzle/` y aplica las pendientes con `npm run db:migrate` contra un `DATABASE_URL` cuyo destino hayas verificado. El esquema actual abarca `0000` a `0020`. Aplicar migraciones actualiza el esquema. El traspaso de registros entre ramas es una operación separada.
- Para importar un archivo de Instagram propio, ejecuta `npm run instagram:importar -- --archivo ruta/al/archivo.json --cuenta UUID`. Para revisar el archivo sin escribir, usa `--validar --usuario nombre` en lugar de `--cuenta`. Para importaciones de competencia usa la ficha de Inspiración o pasa `--cuenta` y `--competidor` al importador.
- `GET /api/health` comprueba conectividad con PostgreSQL. La compilación de producción en Vercel valida además las configuraciones de Claude, comprueba los modelos mediante conteo de tokens y compara el historial de Drizzle con los archivos del proyecto. Detecta configuraciones incompletas antes de exponer el despliegue. La validación del esquema no sustituye el control de registros ni las pruebas de cada flujo.
- Después de comprobar el destino y las variables de producción, usa `vercel deploy --prod --skip-domain` para compilar sin mover el dominio. Revisa el despliegue y luego usa `vercel promote <despliegue>` para asignarlo al dominio.
- Si el acceso directo a la base de producción está limitado a Vercel, el despliegue preparado admite `--build-env APLICAR_MIGRACIONES_NEON=1`. La compilación solo aplica migraciones pendientes sobre un historial existente que coincide con el repositorio.
- Para verificar la entrega, confirma acceso, selección de cuenta, conteos de datos y carga de todos los módulos. Los flujos de pago se verifican bajo sus límites, revisando la respuesta y el registro persistido. Para revertir el tráfico, conserva el despliegue anterior de Vercel. Una reversión del dominio deja las migraciones y registros de Neon en su estado actual.

## Auditoría de producción del 10 de diciembre de 2026

La versión pública está en [Asistente de Marca](https://asistente-marca.vercel.app). La verificación del 10 de diciembre de 2026 confirmó las 20 migraciones de Drizzle (de 0000 a 0019) en Neon de desarrollo y producción. La migración 0019 conservó las huellas de los registros históricos auditados.

| Cuenta activa | Red | Ficha o perfil | Publicaciones verificadas |
| --- | --- | --- | --- |
| MundoYamaha | Facebook | @yamahamundoyamaha | 5 |
| MundoYamaha | TikTok | @mundoyamahaofficial | 5 |
| TekiAgency | LinkedIn | Competidor btodigital | 5 |
| TekiAgency | X | Competidor Símbolo Agencia Digital | 2 |

La auditoría de producción confirmó 17 publicaciones multicanal y 17 capturas asociadas. La prueba adicional de X en la ficha de 20S Agencia guardó el vínculo del perfil y devolvió cero publicaciones. En Instagram, una captura de @tekiagencia mostró 15,84 % de engagement y alcance «No disponible».

El sitio respondió HTTP 200 en el endpoint de salud y redirigió las páginas privadas a /acceso al visitarlas sin sesión. Se verificaron Analítica, Inspiración, Marca, Ideas y Configuración. En una consulta real, Claude recuperó las publicaciones de LinkedIn de btodigital y sus fechas de captura. Los resultados de las 37 pruebas, ESLint, TypeScript y el build están en [GitHub Actions](https://github.com/ChatbotTekiAgency/asistente-marca/actions/runs/48668810546). Los registros de despliegue y conectividad están en [Vercel](https://vercel.com/teki-agency1/asistente-marca/5vcrs2bS2FSymEucTmpXMatZDSBB).

Sentry recibió los mapas de código. La lectura de incidencias requiere acceso de lectura al proyecto, ya que la credencial usada para verificar devolvió HTTP 403.
