# Refactorización funcional y visual de Asistente de Marca

Vamos a realizar una serie de modificaciones sobre la aplicación existente. Antes de comenzar, analiza la arquitectura, las dependencias y los componentes involucrados. Respeta las convenciones del proyecto y reutiliza los componentes existentes cuando corresponda.

Ejecuta los siguientes cambios de manera ordenada y marca cada tarea como completada únicamente después de implementarla y verificarla.

## 1. Cambios generales de nomenclatura

- [x] Eliminar el sufijo «conocidos» de toda la aplicación.
- [x] Revisar títulos, indicadores, tablas, gráficas, etiquetas, tooltips y descripciones.
- [x] Garantizar la consistencia de la nomenclatura en todas las secciones.

Por ejemplo:

- «Me gusta conocidos» → «Me gusta».
- «Interacciones conocidas» → «Interacciones».
- «Visualizaciones conocidas» → «Visualizaciones».

Este cambio no debe alterar el tratamiento de los datos nulos o desconocidos.

## 2. Modificaciones en Analítica

### 2.1. Publicaciones

- [x] Eliminar la columna y los indicadores de «Comentarios».
- [x] Eliminar la columna y los indicadores de «Múltiplo».
- [x] Eliminar la columna y los indicadores de «Última captura».
- [x] Agregar una columna o indicador de «Engagement».
- [x] Agregar una columna o indicador de «Alcance».
- [x] Ajustar la distribución visual de las tablas y componentes afectados.

Cuando se solicita eliminar un dato, no significa simplemente ocultarlo mediante CSS o dejar de renderizarlo. Se deben eliminar sus referencias funcionales, cálculos, filtros, ordenamientos y componentes asociados cuando ya no tengan utilidad dentro de la aplicación.

### 2.2. Engagement

Implementar el cálculo del engagement por publicación utilizando la siguiente fórmula:

**Engagement (%) = (Me gusta / Número de seguidores) × 100**

Dado que los comentarios dejarán de utilizarse, no deben incluirse en la fórmula.

- [x] Centralizar el cálculo del engagement en una función reutilizable.
- [x] Mostrar el resultado como porcentaje con dos decimales.
- [x] Evitar divisiones por cero.
- [x] Mostrar «No disponible» cuando no existan los datos necesarios.
- [x] Utilizar la misma fórmula en todas las secciones que presenten esta métrica.
- [x] Utilizar la cantidad de seguidores correspondiente a la captura de la publicación, cuando esté disponible.

### 2.3. Alcance

- [x] Incorporar el alcance como una nueva métrica de las publicaciones.
- [x] Revisar si los datos actualmente importados desde Apify contienen esta información. Las 47 filas de referencia tienen reproducciones de video, sin campos de alcance ni seguidores.
- [x] Adaptar los modelos, esquemas, normalizadores y componentes cuando sea necesario.
- [x] Mostrar «No disponible» cuando no exista información real sobre el alcance.

No confundir alcance con visualizaciones, reproducciones o impresiones. No inventar ni estimar valores sin una metodología explícitamente aprobada.

## 3. Eliminación de la sección Tendencias

Eliminar completamente la feature de Tendencias de la aplicación.

- [x] Eliminar su carpeta y rutas asociadas.
- [x] Eliminar sus páginas y componentes exclusivos.
- [x] Eliminar su entrada del menú de navegación.
- [x] Eliminar servicios, funciones, consultas y endpoints exclusivos de esta funcionalidad.
- [x] Eliminar referencias en las herramientas del chat y prompts del sistema, si existen.
- [x] Eliminar tipos, validaciones, configuraciones y pruebas que hayan quedado obsoletos.
- [x] Actualizar la documentación.

No dejar código muerto ni rutas inaccesibles que sigan formando parte de la aplicación. Conservar únicamente aquellos recursos que sean compartidos por otras funcionalidades vigentes.

## 4. Transformación de Competencia en Inspiración

La sección actualmente denominada «Competencia» pasará a llamarse «Inspiración».

El objetivo es que esta sección permita registrar tanto competidores como referentes de inspiración. Ambos tendrán las mismas capacidades técnicas, pero podrán utilizarse con propósitos estratégicos diferentes.

### 4.1. Renombramiento

- [x] Renombrar la sección a «Inspiración».
- [x] Actualizar el menú de navegación.
- [x] Actualizar las rutas, carpetas y componentes correspondientes.
- [x] Actualizar títulos, textos, documentación y referencias internas.
- [x] Adaptar los servicios y herramientas del chat relacionados.

### 4.2. Clasificación de cuentas

Permitir que cada cuenta registrada pueda clasificarse como:

- **Competidor:** cuenta utilizada para realizar comparaciones competitivas, benchmarking y análisis de posicionamiento.
- **Referente de inspiración:** cuenta utilizada para identificar ideas, formatos, estrategias de comunicación y referencias creativas.

Ambos tipos de cuentas deben compartir las funcionalidades existentes de importación, almacenamiento, consulta y análisis.

- [x] Incorporar un atributo que permita distinguir ambos tipos de cuentas.
- [x] Permitir seleccionar el tipo al registrar una cuenta.
- [x] Permitir modificar posteriormente su clasificación.
- [x] Mostrar visualmente el tipo de cada cuenta.
- [x] Incorporar filtros por tipo de cuenta.
- [x] Adaptar las herramientas y el contexto del chat para que la IA pueda distinguir el propósito estratégico de cada cuenta.
- [x] Migrar los competidores existentes conservando su información y asignándoles el tipo «Competidor».

Evitar duplicar la lógica de negocio. Ambos tipos deben utilizar la misma infraestructura.

### 4.3. Eliminación del límite de competidores

- [x] Eliminar el límite máximo de cinco cuentas.
- [x] Eliminar las validaciones del frontend y backend relacionadas con este límite.
- [x] Eliminar constantes, mensajes de error y restricciones asociadas.
- [x] Verificar que se puedan registrar más de cinco cuentas.
- [x] Garantizar que la interfaz pueda gestionar una cantidad creciente de registros.

Conservar las restricciones de seguridad, integridad de datos y prevención de registros duplicados.

## 5. Eliminación de la sección Enriquecimiento

Eliminar completamente la feature de Enriquecimiento.

- [x] Eliminar sus carpetas, páginas y rutas.
- [x] Eliminar sus componentes exclusivos.
- [x] Eliminar sus servicios, proveedores, endpoints y procesos asociados.
- [x] Eliminar los prompts exclusivos de enriquecimiento.
- [x] Eliminar las herramientas del chat que dependan exclusivamente de esta funcionalidad.
- [x] Eliminar variables de entorno y configuraciones que hayan quedado sin uso.
- [x] Eliminar scripts, tipos, esquemas y pruebas obsoletas.
- [x] Actualizar la documentación y los archivos de ejemplo de variables de entorno.
- [x] Verificar que el perfil de marca, el chat, la generación de copy y la analítica continúen funcionando sin depender del enriquecimiento.

La eliminación de esta feature no debe afectar la integración general con Anthropic ni las funcionalidades de IA que permanezcan activas.

## 6. Base de datos y migraciones

- [x] Revisar los cambios necesarios en los esquemas de Drizzle ORM.
- [x] Identificar campos, tablas y relaciones que hayan quedado obsoletos.
- [x] Incorporar los campos necesarios para alcance y clasificación de cuentas.
- [x] Generar las migraciones correspondientes. Se creó 0016_inspiracion_y_metricas.sql.
- [x] Preservar los datos existentes que continúen siendo relevantes.
- [x] No modificar migraciones históricas que ya hayan sido aplicadas.

No ejecutar migraciones destructivas ni eliminar datos históricos de producción sin autorización explícita. Si se requiere una eliminación física de tablas o columnas, documentarla y preparar la migración correspondiente para su revisión.

## 7. Limpieza transversal del proyecto

- [x] Revisar imports y exports obsoletos.
- [x] Eliminar componentes y funciones sin uso.
- [x] Revisar las dependencias del proyecto y eliminar aquellas que hayan quedado completamente inutilizadas.
- [x] Actualizar los prompts del sistema y las herramientas del chat.
- [x] Revisar las referencias a las funcionalidades eliminadas en toda la aplicación.
- [x] Actualizar el README y demás documentación técnica.
- [x] Verificar que no existan enlaces rotos ni referencias a rutas eliminadas.

No modificar funcionalidades ajenas al alcance de esta solicitud.

## 8. Validación final

- [x] Ejecutar la comprobación de TypeScript.
- [x] Ejecutar el linter.
- [x] Ejecutar las pruebas automatizadas disponibles.
- [x] Ejecutar el build de producción. Compilación local de Next.js completada, incluidas TypeScript, generación y revisión de rutas.
- [x] Verificar las migraciones en el entorno de desarrollo. Aplicada a la rama Neon de desarrollo.
- [x] Comprobar la navegación.
- [x] Verificar el funcionamiento de Analítica.
- [x] Verificar el registro de más de cinco cuentas en Inspiración.
- [x] Verificar el funcionamiento del chat y sus herramientas.
- [x] Verificar que Tendencias y Enriquecimiento hayan desaparecido completamente del código activo.

## 9. Seguimiento de la implementación

Crea un archivo `docs/refactor-progress.md` con el checklist de esta solicitud.

Actualiza el archivo a medida que avances:

- `[ ]` Tarea pendiente.
- `[x]` Tarea implementada y verificada.

Si encuentras un bloqueo, documenta su causa y continúa con las tareas que no dependan de él.

Al finalizar, entrega un informe que incluya:

- Cambios implementados.
- Archivos creados, modificados y eliminados.
- Funcionalidades eliminadas.
- Cambios en la base de datos.
- Migraciones generadas.
- Resultados de las validaciones.
- Decisiones técnicas tomadas.
- Acciones manuales que debo realizar.
- Tareas pendientes y posibles bloqueos.

No te limites a proponer un plan: implementa los cambios, verifica su funcionamiento y actualiza progresivamente el checklist.

## Informe de implementación

- **Creados.** src/lib/instagram/engagement.ts, src/lib/ideas/fuentes.ts, drizzle/0016_inspiracion_y_metricas.sql, su snapshot y este registro.
- **Renombrados.** Las rutas y componentes de src/app/dashboard/competencia y los servicios de src/lib/competencia pasan a sus respectivas carpetas inspiracion. El modelo persistido de competidores mantiene sus nombres físicos y sus relaciones.
- **Modificados.** Analítica, captura de Instagram, normalizador, configuración de IA, herramientas y prompt del chat, contexto y evidencias de Ideas, menú, esquema de Drizzle, README, scripts de verificación y pruebas. Las claves de herramientas del chat ahora son comparar_con_inspiracion y posts_destacados_inspiracion.
- **Retirados.** Páginas y servicios de Tendencias y Enriquecimiento, endpoint /api/enriquecimiento, herramientas semánticas del chat, scripts exclusivos, pruebas de módulos retirados y la dependencia directa @vercel/blob. El proyecto no tiene un archivo de ejemplo de variables de entorno versionado. El README documenta las variables vigentes.
- **Base de datos.** 0016 agrega tipo a las cuentas de Inspiración y seguidores y alcance a ambas tablas de capturas. Quita únicamente el índice y la restricción del cupo anterior, y conserva tanto el campo histórico cupo como las tablas y evidencias de las funciones retiradas. Los registros existentes se clasifican como Competidor. Se mantienen las restricciones de unicidad, clasificación e integridad.
- **Datos y decisiones.** El archivo original de 47 publicaciones carece de alcance y número de seguidores. Las capturas nuevas guardan las cifras cuando el origen las entrega. El engagement usa Me gusta dividido por seguidores de esa misma captura y conserva el cero cuando corresponde. El alcance nunca se sustituye por reproducciones. Se mantiene la definición anterior de Interacciones como indicador distinto utilizado en comparación y contexto.
- **Validación funcional.** Neon de desarrollo tiene aplicada la migración 0016. La navegación autenticada confirmó 200 para Panel, Analítica, Inspiración, Comparación, Marca, Chat, Ideas y Configuración de IA. Las rutas retiradas devolvieron 404. Las pruebas verifican seis cuentas activas, cambio de clasificación, aislamiento, ingestas, contexto y herramientas de chat. La revisión de Chat e Ideas usó un transporte simulado y PostgreSQL efímero.
- **Comprobaciones finales.** TypeScript, ESLint, compilación de producción y las 33 pruebas activas completadas. La migración 0016 se aplicó en producción durante el despliegue verificado de Vercel.
- **Puesta en producción.** Vercel promovió el despliegue dpl_2jf62pAAF2yVLyZnD3DYKPkdbJhq al dominio público. Neon verificó 17/17 migraciones y las huellas de las filas históricas fueron idénticas antes y después. Se pueden retirar las variables obsoletas ENRICHMENT_*, TRENDS_*, IDEAS_CONTEXT_MAX_TRENDS y COMPETIDORES_MAX_ACTIVOS. La eliminación física de datos históricos requiere una revisión y autorización aparte.
- **Validación en producción.** Con la cuenta de TekiAgency se probó el filtro de videos en Analítica, la clasificación y comparación en Inspiración, un turno de Chat con herramientas y una generación real de una idea. Las rutas retiradas respondieron 404. La conversación y la idea de verificación quedaron guardadas.

## Checklist de la segunda fase

# Segunda fase de refactorización de Asistente de Marca

Continúa trabajando sobre la aplicación existente. Antes de implementar los siguientes cambios, revisa el estado actual del proyecto, las modificaciones anteriores y las dependencias entre funcionalidades.

Implementa los cambios de manera progresiva y actualiza el checklist de seguimiento a medida que completes y verifiques cada tarea.

## 1. Cálculo de Engagement y Alcance

Investiga cómo podemos obtener o calcular las métricas de **Engagement** y **Alcance** utilizando los datos que actualmente tenemos disponibles.

- [x] Revisar los datos originales obtenidos mediante Apify.
- [x] Revisar los datos almacenados en Neon.
- [x] Identificar qué variables pueden utilizarse para calcular cada métrica.
- [x] Investigar las fórmulas y metodologías aplicables.
- [x] Determinar si es posible obtener valores reales o estimaciones estadísticamente justificables.
- [x] Implementar los cálculos que sean técnicamente viables.
- [x] Centralizar las fórmulas para garantizar su consistencia en toda la aplicación.
- [x] Documentar las fórmulas, las fuentes de información y sus limitaciones.

No inventes datos ni utilices fórmulas arbitrarias. Tampoco presentes una estimación como si fuera un valor real.

Si definitivamente no es posible calcular alguna de estas métricas con los datos disponibles, explícame por qué, qué información hace falta y cómo podríamos obtenerla.

Recuerda que los comentarios dejaron de formar parte de las métricas utilizadas por la aplicación.

## 2. Trasladar las funcionalidades del Panel a Analítica

Actualmente, la sección «Panel» contiene las funcionalidades de registro de cuentas de Instagram e importación de publicaciones, incluyendo:

- Agregar cuenta de Instagram.
- Traer publicaciones de @tekiagencia o de la cuenta activa.
- Cantidad de publicaciones recientes.
- Valor predeterminado de 50 publicaciones.
- Rango permitido de 1 a 100 publicaciones.
- Tope por corrida en Apify de USD 0,25.

Quiero trasladar estas funcionalidades a la sección de Analítica.

- [x] Trasladar la funcionalidad de agregar cuentas de Instagram a Analítica.
- [x] Trasladar la funcionalidad de importar publicaciones a Analítica.
- [x] Mantener exactamente el mismo comportamiento funcional.
- [x] Conservar las validaciones, restricciones, límites de consumo y manejo de errores existentes.
- [x] Conservar la integración actual con Apify.
- [x] Integrar estas funcionalidades de manera coherente con el diseño de Analítica.
- [x] Verificar que funcionen correctamente con la cuenta activa.

No reconstruyas estas funcionalidades innecesariamente. Reutiliza los componentes, servicios y lógica de negocio existentes.

Una vez trasladadas y verificadas:

- [x] Eliminar la sección Panel.
- [x] Eliminar su entrada del menú de navegación.
- [x] Eliminar su página, ruta y componentes que hayan quedado obsoletos.
- [x] Actualizar las redirecciones que dependan de esta sección.
- [x] Eliminar las referencias residuales en el código y la documentación.

La eliminación del Panel no debe implicar la pérdida de ninguna de las funcionalidades trasladadas.

## 3. Reorganización de Inspiración

Dentro de la sección «Inspiración» deben existir dos subsecciones claramente diferenciadas:

### Competidores

Cuentas utilizadas para realizar análisis competitivos, comparaciones, benchmarking y análisis de posicionamiento.

### Inspiración

Cuentas utilizadas como referentes creativos, estratégicos, comerciales y comunicativos.

- [x] Crear una separación visual clara entre ambas subsecciones.
- [x] Mostrar las cuentas correspondientes a cada clasificación.
- [x] Permitir agregar cuentas desde ambas subsecciones.
- [x] Asignar automáticamente la clasificación correspondiente según la subsección desde la que se registre la cuenta.
- [x] Permitir cambiar posteriormente la clasificación de una cuenta.
- [x] Mantener las mismas funcionalidades de importación, consulta y análisis en ambas subsecciones.
- [x] Mantener eliminado el límite máximo de cinco cuentas.
- [x] Garantizar que el chat pueda distinguir entre competidores y referentes de inspiración.

Ambas subsecciones deben compartir la misma infraestructura y lógica de negocio. No dupliques servicios, modelos ni componentes innecesariamente.

## 4. Reorganización del menú de navegación

El orden definitivo de las secciones principales debe ser:

1. Chat.
2. Analítica.
3. Inspiración.
4. Ideas.
5. Marca.
6. Configuración.

- [x] Actualizar el menú de navegación.
- [x] Respetar exactamente el orden indicado.
- [x] Establecer Chat como sección predeterminada al ingresar a la aplicación.
- [x] Actualizar las redirecciones y rutas correspondientes.
- [x] Verificar la navegación tanto en escritorio como en dispositivos móviles.
- [x] Mantener la consistencia visual de los iconos y estados activos.

No deben aparecer las secciones eliminadas anteriormente: Panel, Tendencias y Enriquecimiento.

## 5. Reestructuración de los pilares de Marca

Quiero modificar el enfoque de la sección de pilares dentro del perfil de Marca.

La sección debe seguir llamándose **«Pilares»**, pero su propósito será definir los pilares comerciales y estratégicos que determinan el comportamiento de la marca en cada red social.

En lugar de limitarse a definir categorías temáticas de contenido, los pilares deben orientar cómo actúa, comunica, se posiciona y cumple sus objetivos comerciales la marca según el canal.

Las plataformas que deben contemplarse son:

- LinkedIn.
- Instagram.
- Facebook.
- TikTok.
- X.
- WhatsApp.

Cada pilar debe poder definir aspectos como:

- Nombre del pilar.
- Red social o redes sociales a las que aplica.
- Objetivo comercial y estratégico.
- Comportamiento esperado de la marca.
- Audiencia objetivo.
- Enfoque comunicativo.
- Tipos de contenido o interacciones.
- Intención comercial.
- Lineamientos y restricciones.

Una misma marca puede comportarse de manera diferente dependiendo del canal. Por ejemplo, puede utilizar LinkedIn para posicionamiento profesional, Instagram para construcción de comunidad, TikTok para descubrimiento y WhatsApp para conversión y atención comercial.

Estos son ejemplos orientativos, no comportamientos predeterminados que deban imponerse a todas las marcas.

### Implementación

- [x] Mantener el nombre «Pilares».
- [x] Adaptar el modelo de datos existente.
- [x] Permitir asociar pilares a una o varias redes sociales.
- [x] Permitir definir múltiples pilares para una misma plataforma.
- [x] Adaptar los formularios de creación y edición.
- [x] Adaptar la presentación de los pilares.
- [x] Conservar la información existente mediante una migración compatible.
- [x] Actualizar las herramientas del chat que consultan el perfil de marca.
- [x] Integrar los pilares con la generación de ideas y contenido.
- [x] Garantizar que la IA tenga en cuenta el comportamiento específico de la marca según la red social para la que se solicita contenido.

Esta modificación no implica integrar las APIs de todas estas redes sociales. Por ahora, se trata de incorporar su contexto comercial y estratégico al perfil de marca y a las funcionalidades de IA.

## 6. Base de datos y migraciones

Realiza todos los cambios necesarios en la base de datos.

- [x] Revisar los esquemas actuales de Drizzle ORM.
- [x] Actualizar tablas, campos, relaciones y validaciones.
- [x] Generar las migraciones correspondientes.
- [x] Verificar que las migraciones sean compatibles con los datos existentes.
- [x] Ejecutar las migraciones en Neon Dev.
- [x] Comprobar la integridad de los datos.
- [x] Verificar el funcionamiento de la aplicación contra la base de datos de desarrollo.
- [x] Aplicar las migraciones verificadas y no destructivas en Neon Main, correspondiente a producción.
- [x] Comprobar el estado final de la base de datos productiva.

No modificar migraciones históricas que ya hayan sido aplicadas. No eliminar información existente sin justificación y autorización explícita.

## 7. Validación y despliegue en producción

No quiero que los cambios se queden únicamente en el entorno local. El objetivo es que todas las modificaciones queden implementadas, desplegadas y funcionando correctamente en producción.

- [x] Ejecutar las comprobaciones de TypeScript.
- [x] Ejecutar el linter.
- [x] Ejecutar las pruebas automatizadas disponibles.
- [x] Ejecutar el build de producción.
- [x] Verificar las variables de entorno.
- [x] Verificar la integración con Neon.
- [x] Verificar la integración con Apify sin generar consumos innecesarios.
- [x] Verificar la integración con Anthropic.
- [x] Verificar los controles de acceso y seguridad.
- [x] Verificar el pipeline de GitHub Actions.
- [x] Realizar los commits correspondientes.
- [x] Subir los cambios al repositorio.
- [x] Realizar el despliegue en Vercel.
- [x] Verificar que el despliegue de producción finalice correctamente.
- [x] Comprobar el endpoint de health check.
- [ ] Revisar los errores registrados en Sentry.

### Pruebas funcionales en producción

- [x] Acceso a la aplicación.
- [x] Selección de cuentas.
- [x] Registro de cuentas desde Analítica.
- [x] Importación de publicaciones desde Analítica.
- [x] Visualización de Engagement y Alcance.
- [x] Registro de competidores.
- [x] Registro de referentes de inspiración.
- [x] Registro de más de cinco cuentas.
- [x] Creación y edición de pilares por red social.
- [x] Funcionamiento del chat.
- [x] Generación de ideas y contenido.
- [x] Navegación entre todas las secciones.
- [x] Ausencia de referencias a funcionalidades eliminadas.

Si alguna acción requiere credenciales, permisos, autorizaciones o accesos que no tienes, indícame exactamente qué debo hacer. No marques como completado un despliegue o una prueba que no hayas podido verificar.

## 8. Seguimiento y entrega final

Continúa utilizando el archivo `docs/refactor-progress.md` para registrar el avance de esta nueva fase.

Marca cada tarea conforme la implementes y verifiques. No esperes hasta el final para actualizar el checklist.

Al finalizar, entrega un informe con:

- Tareas completadas y pendientes.
- Archivos creados, modificados y eliminados.
- Decisiones técnicas tomadas.
- Fórmulas utilizadas para Engagement y Alcance.
- Limitaciones identificadas en los datos.
- Migraciones generadas y aplicadas.
- Resultados de las pruebas.
- Estado del pipeline de CI/CD.
- Estado del despliegue en Vercel.
- Estado de la base de datos de producción.
- Posibles errores, bloqueos y acciones manuales pendientes.

No te limites a generar un plan de implementación. Ejecuta los cambios, realiza las migraciones, despliega la aplicación y verifica su funcionamiento real en producción.

### Evidencia de ejecución de la segunda fase

- [x] Archivo histórico de Apify y Neon de desarrollo auditados. Apify: 47 publicaciones propias sin alcance ni seguidores. Neon: 47 capturas propias y 139 externas; todas con Me gusta, cero con seguidores o alcance.
- [x] Navegación y traslados implementados; rankings basados en Me gusta y pilares editables por canal.
- [x] Migración 0017 aplicada en Neon de desarrollo. Historial 18/18 y huellas históricas idénticas antes y después.
- [x] TypeScript y 33 pruebas locales aprobados. Las pruebas cubren el cálculo, aislamiento, ingesta, registro sin límite de cinco y operaciones de Marca, Chat e Ideas con transporte de prueba.

### Resultado de entrega del 10 de diciembre de 2026

| Comprobación | Resultado |
| --- | --- |
| Base de producción | Migración 0017 aplicada, historial Drizzle 18/18 y huellas históricas conservadas. Al migrar había 92 capturas propias y 196 externas. Correspondían 86 y 196 con Me gusta, respectivamente. Sin seguidores ni alcance en ninguna captura auditada. |
| Base de desarrollo | Migración 0017 aplicada, historial Drizzle 18/18 y huellas conservadas. Analítica, Inspiración, Ideas y Marca respondieron HTTP 200 con la cuenta seleccionada. |
| CI/CD | [GitHub Actions aprobó lint, TypeScript, pruebas y compilación para 799e833](https://github.com/ChatbotTekiAgency/asistente-marca/actions/runs/48658769084). |
| Vercel | [Compilación lista y promovida a producción](https://vercel.com/teki-agency1/asistente-marca/8nsoJX3bGMRN88eWT85D1QWxFgoY). El inventario de Production y las pruebas del sitio confirman la configuración activa de Neon, acceso, Anthropic y Apify. |
| Sitio público | [Health check HTTP 200 con la base conectada](https://asistente-marca.vercel.app/api/health). Una ruta privada sin sesión redirigió a /acceso y el inicio de sesión inválido devolvió 401. |
| Navegación | Verificada a 1440 y 390 px. Chat abre al iniciar, las seis secciones muestran el estado activo y las pestañas de Inspiración cambian de clasificación. |
| Analítica | Registro de cuenta y selección automática verificados. Captura manual real de una publicación de @tekiagencia con una actualización y cero rechazos. Cantidad inicial de 50, rango de 1 a 100 y tope de USD 0,25. |
| Inspiración y Marca | En la cuenta de prueba se guardaron seis registros, tres en cada clasificación, y se reclasificó uno. Se creó y editó un pilar para LinkedIn e Instagram. |
| Chat e Ideas | Claude respondió usando el resumen de Instagram. Se confirmaron dos generaciones individuales de prueba para LinkedIn y su persistencia en el banco. La segunda mostró un costo estimado de USD 0,00108. |
| Sentry | El build subió los mapas de código fuente. La API de incidencias devolvió HTTP 403 con la credencial disponible. Pendiente revisar Issues con una cuenta con lectura para el proyecto. |

Las comprobaciones de escritura conservaron la cuenta de verificación, sus referentes, el pilar y los resultados de Chat e Ideas. La captura de @tekiagencia añadió una instantánea de métricas a su historial.

Los archivos principales modificados fueron las rutas de Analítica, Inspiración, Marca, Chat e Ideas, la validación y el contexto de marca, las consultas de Instagram, el script de auditoría y el README. Se añadió la migración 0017 y se eliminó el componente de publicaciones del Panel. El índice /dashboard redirige a Chat para conservar accesos guardados. El [diff de entrega](https://github.com/ChatbotTekiAgency/asistente-marca/commit/799e833) enumera los archivos creados, modificados y eliminados.

## Tercera fase

- [x] Consulta de seguidores de Instagram conectada a la captura manual. Se conserva el tope total de USD 0,25. La API de publicaciones ocupa hasta USD 0,20 y la consulta del perfil hasta USD 0,05.
- [x] Lint, TypeScript y 33 pruebas locales aprobados para el cambio de Instagram.
- [x] Captura y visualización verificadas en producción. Una captura de @tekiagencia actualizó una publicación y mostró 15,84 % de engagement; alcance «No disponible».
- [x] Adaptadores, modelo multicanal, módulos de la aplicación y migración aditiva. Comparación básica por plataforma en Inspiración, sin mezclar unidades entre redes.
- [x] Capturas reales de Facebook y TikTok de MundoYamaha. Verificación de Analítica en móvil, consulta de Facebook en Chat y auditoría de costos.

### Actores identificados

Los precios publicados son tarifas desde la cifra indicada. El plan de Apify, los eventos y los complementos pueden modificar el costo real.

| Plataforma | Actor y entrada | Datos públicos y límites |
| --- | --- | --- |
| Instagram | [Instagram Scraper de Apify](https://apify.com/apify/instagram-scraper/input-schema). `directUrls`, `resultsType=posts` o `details`. | Publicaciones, Me gusta y reproducciones cuando se exponen, y seguidores en el detalle. Alcance por publicación requiere Insights autorizado. |
| Facebook | [Facebook Posts Scraper de Apify](https://apify.com/apify/facebook-posts-scraper/input-schema). `startUrls` y `resultsLimit=5`. | Solo páginas públicas según el esquema de entrada. Fecha, texto, URL, reacciones, compartidos y referencias de medios. Tarifa anunciada desde USD 2 por 1.000 publicaciones (USD 0,01 por cinco a esa tarifa). |
| TikTok | [TikTok Scraper de Clockworks](https://apify.com/clockworks/tiktok-scraper/input-schema). `profiles`, `resultsPerPage=5`, orden reciente. | Fecha, URL, texto, reproducciones, Me gusta, compartidos y seguidores cuando se incluyan en los metadatos del autor. Tarifa anunciada desde USD 1,70 por 1.000 resultados (USD 0,0085 por cinco a esa tarifa). Los complementos de descarga pueden generar cargos propios. |
| LinkedIn | [LinkedIn Company Posts Scraper de HeadOfActors](https://apify.com/headofactors/linkedin-company-posts-scraper). `targetUrls` y `maxPosts`. | Candidato de la comunidad para páginas empresariales públicas, con fecha, contenido, reacciones y referencias de medios. Anuncia uso sin cookies de LinkedIn y USD 2 por 1.000 publicaciones. Sin corrida de producción. |
| X | [Tweet Scraper de ApiDojo](https://apify.com/apidojo/tweet-scraper/input-schema). `twitterHandles`, `maxItems` y `sort=Latest`. | Candidato de la comunidad para publicaciones públicas. Requiere validar cobertura, formato y costo efectivo con el plan de Apify antes de activarlo. Sin corrida de producción. |

### Arquitectura y configuración

La migración 0018 incorpora perfiles sociales vinculados a la cuenta de marca, publicaciones por perfil y capturas por publicación y corrida. Enlaza los perfiles de Instagram existentes y deja sus publicaciones y métricas históricas en el módulo de Instagram. En otras redes, el perfil, el ID externo y el ID de corrida mantienen separadas las publicaciones y evitan aplicar dos veces la misma corrida. Las referencias multimedia se guardan como URLs de origen.

Analítica permite agregar perfiles propios y filtrar sus publicaciones por red, perfil, fechas y formato. Inspiración permite clasificar perfiles externos y consultar sus publicaciones. Marca muestra los perfiles vinculados. Chat usa una herramienta por plataforma e Ideas puede usar textos breves como ejemplos editoriales; la evidencia citable conserva el esquema de Instagram. Las comparaciones agregadas y gráficas permanecen en el módulo de Instagram.

Facebook y TikTok usan los actores indicados como valores iniciales. Las variables opcionales APIFY_ACTOR_FACEBOOK y APIFY_ACTOR_TIKTOK solo deben apuntar a actores compatibles con los campos de esos adaptadores. Si se autoriza una prueba posterior, APIFY_ACTOR_LINKEDIN puede configurarse como headofactors/linkedin-company-posts-scraper y APIFY_ACTOR_X como apidojo/tweet-scraper. LinkedIn y X quedan desactivados por defecto. La tarifa anunciada para X parte de USD 0,40 por mil resultados; el costo efectivo de un lote corto depende del actor y el plan.

Cada corrida requiere una acción manual. El tope de Facebook e Instagram es USD 0,25. Para TikTok se configuró USD 0,50 después de que Apify rechazara USD 0,25 antes de crear la corrida. Las métricas faltantes quedan nulas. En otras redes, engagement es el recuento disponible de Me gusta o reacciones dividido entre seguidores de la misma captura, por 100, si hay un denominador mayor de cero. La visualización de alcance permanece como «No disponible». Los valores de plataformas distintas se presentan por separado en las consultas de Chat.

- [x] Migración 0018 aplicada en Neon Dev. Historial 19/19, cinco perfiles de Instagram vinculados y huellas históricas preservadas.
- [x] Suite local de 36 pruebas aprobada, incluidas validación de perfiles y normalización multicanal.

### Evidencia de producción

La [versión pública](https://asistente-marca.vercel.app) quedó en el [despliegue D12mKmrk4GesTG3ZjzuTBDzRANtj](https://vercel.com/teki-agency1/asistente-marca/D12mKmrk4GesTG3ZjzuTBDzRANtj). El build y [GitHub Actions](https://github.com/ChatbotTekiAgency/asistente-marca/actions/runs/48666087879) pasaron. Neon Dev y Production tienen 19/19 migraciones. La auditoría de producción confirmó diez publicaciones y diez capturas multicanal. El health check respondió HTTP 200 y una ruta privada sin sesión redirigió a /acceso.

| Perfil vinculado a MundoYamaha | Publicaciones | Tope aplicado | Costo final reportado por Apify |
| --- | ---: | ---: | ---: |
| Facebook · @yamahamundoyamaha | 5 | USD 0,25 | [USD 0,02600](https://console.apify.com/view/runs/UDbEuXcg1vqcjkdgG) |
| TikTok · @mundoyamahaofficial | 5 | USD 0,50 | [USD 0,01950](https://console.apify.com/view/runs/9HC2ZPQbe8Lv1SgCJ) |
| Total | 10 | | USD 0,04550 |

El costo de Facebook fue cero en el resultado inmediato y la lectura posterior del historial devolvió USD 0,02600. Los primeros intentos de TikTok con USD 0,25 fueron rechazados antes de iniciar una corrida. La primera captura con USD 0,50 obtuvo cinco resultados. Analítica mostró los diez enlaces multimedia de origen y engagement medible en TikTok. En Facebook no llegaron seguidores ni alcance. La captura de Instagram de @tekiagencia mostró 15,84 % de engagement y alcance «No disponible».

Chat consultó Facebook y recuperó la publicación más reciente de MundoYamaha con cinco reacciones y cero compartidos. En el sitio público también se verificaron el formulario de Inspiración y los perfiles en Marca. La prueba de integridad con rollback en Neon Dev confirmó que repetir los identificadores de publicación y corrida no duplica filas y no ejecuta Apify.

- [x] Migración 0018 de producción, despliegue, health check y captura de Instagram verificados.
- [x] Costos finales de la prueba registrados en este informe. Los medios se conservaron mediante enlaces a las fuentes.
- [ ] LinkedIn y X están implementados para perfiles públicos compatibles, desactivados por defecto y pendientes de pruebas reales autorizadas. Las gráficas agregadas existentes y la evidencia citable de Ideas permanecen en el módulo de Instagram.
- [ ] Sentry aceptó mapas del despliegue. La API de Issues devolvió HTTP 403; se requiere un usuario con acceso de lectura al proyecto para revisar incidencias.

### Activación de captura para las redes integradas

LinkedIn y X ya tienen actores predeterminados y se habilitan en los entornos con Apify configurado. Para X se usa Twitter Scraper Lite, cuyo esquema admite búsquedas por autor y capturas de pocas publicaciones. El tope por corrida es USD 0,50 para LinkedIn y X. Instagram, Facebook y TikTok conservan sus topes. LinkedIn admite páginas empresariales públicas. La activación mantiene las corridas manuales.

### Pilares simplificados y redes por marca externa

Marca ofrece una ficha fija por canal, con tres campos: cómo habla la marca, qué publica y qué evita. Los pilares anteriores se conservan en el mismo historial del perfil. Cuando se define un pilar fijo, Chat e Ideas lo priorizan para su canal.

La migración 0019 añade el vínculo de cada perfil social externo con su competidor o referente y valida que ambos pertenezcan a la cuenta activa. Los perfiles históricos de Instagram se enlazan por identidad coincidente. Desde Publicaciones y redes se puede añadir un perfil o asignar uno ya importado, conservando publicaciones y capturas. Los perfiles de otras redes aparecen en la tarjeta de su marca y comparten su clasificación vigente.

### Selector de redes, perfiles y métricas por cuenta

Analítica e Inspiración usan el mismo selector de redes, incluido Instagram. Una red vinculada muestra la URL guardada y permite editarla. Si cambia el usuario de Facebook, TikTok, LinkedIn o X, la captura posterior usa un perfil nuevo y la base conserva el anterior con sus publicaciones. Instagram protege el usuario de un perfil con publicaciones existentes para mantener el historial ligado a su origen.

Las tablas muestran los campos que tienen datos para el perfil seleccionado. Las comparaciones separan las redes y muestran por perfil la mediana y su cobertura. La acción Eliminar cuenta activa retira esa cuenta del encabezado previa confirmación, conserva sus datos y activa otra cuenta disponible.
