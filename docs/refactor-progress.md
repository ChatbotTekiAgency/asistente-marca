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

- [ ] Revisar los datos originales obtenidos mediante Apify.
- [ ] Revisar los datos almacenados en Neon.
- [ ] Identificar qué variables pueden utilizarse para calcular cada métrica.
- [ ] Investigar las fórmulas y metodologías aplicables.
- [ ] Determinar si es posible obtener valores reales o estimaciones estadísticamente justificables.
- [ ] Implementar los cálculos que sean técnicamente viables.
- [ ] Centralizar las fórmulas para garantizar su consistencia en toda la aplicación.
- [ ] Documentar las fórmulas, las fuentes de información y sus limitaciones.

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

- [ ] Trasladar la funcionalidad de agregar cuentas de Instagram a Analítica.
- [ ] Trasladar la funcionalidad de importar publicaciones a Analítica.
- [ ] Mantener exactamente el mismo comportamiento funcional.
- [ ] Conservar las validaciones, restricciones, límites de consumo y manejo de errores existentes.
- [ ] Conservar la integración actual con Apify.
- [ ] Integrar estas funcionalidades de manera coherente con el diseño de Analítica.
- [ ] Verificar que funcionen correctamente con la cuenta activa.

No reconstruyas estas funcionalidades innecesariamente. Reutiliza los componentes, servicios y lógica de negocio existentes.

Una vez trasladadas y verificadas:

- [ ] Eliminar la sección Panel.
- [ ] Eliminar su entrada del menú de navegación.
- [ ] Eliminar su página, ruta y componentes que hayan quedado obsoletos.
- [ ] Actualizar las redirecciones que dependan de esta sección.
- [ ] Eliminar las referencias residuales en el código y la documentación.

La eliminación del Panel no debe implicar la pérdida de ninguna de las funcionalidades trasladadas.

## 3. Reorganización de Inspiración

Dentro de la sección «Inspiración» deben existir dos subsecciones claramente diferenciadas:

### Competidores

Cuentas utilizadas para realizar análisis competitivos, comparaciones, benchmarking y análisis de posicionamiento.

### Inspiración

Cuentas utilizadas como referentes creativos, estratégicos, comerciales y comunicativos.

- [ ] Crear una separación visual clara entre ambas subsecciones.
- [ ] Mostrar las cuentas correspondientes a cada clasificación.
- [ ] Permitir agregar cuentas desde ambas subsecciones.
- [ ] Asignar automáticamente la clasificación correspondiente según la subsección desde la que se registre la cuenta.
- [ ] Permitir cambiar posteriormente la clasificación de una cuenta.
- [ ] Mantener las mismas funcionalidades de importación, consulta y análisis en ambas subsecciones.
- [ ] Mantener eliminado el límite máximo de cinco cuentas.
- [ ] Garantizar que el chat pueda distinguir entre competidores y referentes de inspiración.

Ambas subsecciones deben compartir la misma infraestructura y lógica de negocio. No dupliques servicios, modelos ni componentes innecesariamente.

## 4. Reorganización del menú de navegación

El orden definitivo de las secciones principales debe ser:

1. Chat.
2. Analítica.
3. Inspiración.
4. Ideas.
5. Marca.
6. Configuración.

- [ ] Actualizar el menú de navegación.
- [ ] Respetar exactamente el orden indicado.
- [ ] Establecer Chat como sección predeterminada al ingresar a la aplicación.
- [ ] Actualizar las redirecciones y rutas correspondientes.
- [ ] Verificar la navegación tanto en escritorio como en dispositivos móviles.
- [ ] Mantener la consistencia visual de los iconos y estados activos.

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

- [ ] Mantener el nombre «Pilares».
- [ ] Adaptar el modelo de datos existente.
- [ ] Permitir asociar pilares a una o varias redes sociales.
- [ ] Permitir definir múltiples pilares para una misma plataforma.
- [ ] Adaptar los formularios de creación y edición.
- [ ] Adaptar la presentación de los pilares.
- [ ] Conservar la información existente mediante una migración compatible.
- [ ] Actualizar las herramientas del chat que consultan el perfil de marca.
- [ ] Integrar los pilares con la generación de ideas y contenido.
- [ ] Garantizar que la IA tenga en cuenta el comportamiento específico de la marca según la red social para la que se solicita contenido.

Esta modificación no implica integrar las APIs de todas estas redes sociales. Por ahora, se trata de incorporar su contexto comercial y estratégico al perfil de marca y a las funcionalidades de IA.

## 6. Base de datos y migraciones

Realiza todos los cambios necesarios en la base de datos.

- [ ] Revisar los esquemas actuales de Drizzle ORM.
- [ ] Actualizar tablas, campos, relaciones y validaciones.
- [ ] Generar las migraciones correspondientes.
- [ ] Verificar que las migraciones sean compatibles con los datos existentes.
- [ ] Ejecutar las migraciones en Neon Dev.
- [ ] Comprobar la integridad de los datos.
- [ ] Verificar el funcionamiento de la aplicación contra la base de datos de desarrollo.
- [ ] Aplicar las migraciones verificadas y no destructivas en Neon Main, correspondiente a producción.
- [ ] Comprobar el estado final de la base de datos productiva.

No modificar migraciones históricas que ya hayan sido aplicadas. No eliminar información existente sin justificación y autorización explícita.

## 7. Validación y despliegue en producción

No quiero que los cambios se queden únicamente en el entorno local. El objetivo es que todas las modificaciones queden implementadas, desplegadas y funcionando correctamente en producción.

- [ ] Ejecutar las comprobaciones de TypeScript.
- [ ] Ejecutar el linter.
- [ ] Ejecutar las pruebas automatizadas disponibles.
- [ ] Ejecutar el build de producción.
- [ ] Verificar las variables de entorno.
- [ ] Verificar la integración con Neon.
- [ ] Verificar la integración con Apify sin generar consumos innecesarios.
- [ ] Verificar la integración con Anthropic.
- [ ] Verificar los controles de acceso y seguridad.
- [ ] Verificar el pipeline de GitHub Actions.
- [ ] Realizar los commits correspondientes.
- [ ] Subir los cambios al repositorio.
- [ ] Realizar el despliegue en Vercel.
- [ ] Verificar que el despliegue de producción finalice correctamente.
- [ ] Comprobar el endpoint de health check.
- [ ] Revisar los errores registrados en Sentry.

### Pruebas funcionales en producción

- [ ] Acceso a la aplicación.
- [ ] Selección de cuentas.
- [ ] Registro de cuentas desde Analítica.
- [ ] Importación de publicaciones desde Analítica.
- [ ] Visualización de Engagement y Alcance.
- [ ] Registro de competidores.
- [ ] Registro de referentes de inspiración.
- [ ] Registro de más de cinco cuentas.
- [ ] Creación y edición de pilares por red social.
- [ ] Funcionamiento del chat.
- [ ] Generación de ideas y contenido.
- [ ] Navegación entre todas las secciones.
- [ ] Ausencia de referencias a funcionalidades eliminadas.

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
