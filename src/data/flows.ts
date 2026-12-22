import type { Lang } from './content'

// Flujos de los apartados de Avantech y SIGMA. Cada flujo es un diagrama de secuencia:
// los actores son las columnas y los pasos, las flechas entre ellos.
// Las rutas, los nombres y los datos de los ejemplos son ilustrativos.

type Text = Record<Lang, string>
export type Method = 'GET' | 'POST' | 'MOCK' | 'PUSH' | 'JOB'

export type Actor = { id: string; name: Text; tech: string }

export type Step = {
  from: string
  /** Igual a `from` cuando el paso ocurre dentro del mismo actor. */
  to: string
  /** Texto corto sobre la flecha. */
  label: Text
  title: Text
  text: Text
  code: Text | string
  /** `response`: vuelve hacia quien preguntó. `async`: nadie se queda esperando. */
  kind?: 'response' | 'async'
}

export type Flow = { id: string; method: Method; path: string; title: Text; actors: Actor[]; steps: Step[] }

export type CaseStudy = { jobId: string; intro: Text; flows: Flow[] }

const same = (s: string): Text => ({ es: s, en: s })

const security: Actor = { id: 'security', name: { es: 'Seguridad', en: 'Security' }, tech: 'Spring Security' }
const database: Actor = { id: 'db', name: { es: 'Base de datos', en: 'Database' }, tech: 'SQL' }

const avantech: CaseStudy = {
  jobId: 'avantech',
  intro: {
    es: 'Yo hacía el backend y otro equipo hacía el frontend. Elige una operación y recorre, paso a paso, qué pasaba entre los dos.',
    en: 'I built the backend and another team built the frontend. Pick an operation and walk through what happened between the two, step by step.',
  },
  flows: [
    {
      id: 'read',
      method: 'GET',
      path: '/api/v1/projects',
      title: { es: 'Consultar los proyectos', en: 'List the projects' },
      actors: [
        { id: 'front', name: same('Frontend'), tech: 'HTTP + JSON' },
        security,
        { id: 'service', name: { es: 'Microservicio', en: 'Microservice' }, tech: 'Spring WebFlux' },
        { id: 'cache', name: { es: 'Caché', en: 'Cache' }, tech: 'Redis' },
        database,
      ],
      steps: [
        {
          from: 'front',
          to: 'security',
          label: same('GET + JWT'),
          title: { es: 'El frontend pide los proyectos', en: 'The frontend asks for the projects' },
          text: {
            es: 'La pantalla llama a la API REST y envía el token JWT que recibió al iniciar sesión. Ese token dice quién es el usuario.',
            en: 'The screen calls the REST API and sends the JWT it received at login. That token says who the user is.',
          },
          code: 'GET /api/v1/projects HTTP/1.1\nAuthorization: Bearer eyJhbGciOi…\nAccept: application/json',
        },
        {
          from: 'security',
          to: 'security',
          label: same('JWT + RBAC'),
          title: { es: 'Se revisa quién es y qué puede ver', en: 'Who is it, and what can they see?' },
          text: {
            es: 'Spring Security valida el token y comprueba si el rol tiene permiso en ese endpoint. También identifica la empresa del usuario, para que nadie vea datos de otra.',
            en: 'Spring Security validates the token and checks whether the role is allowed on that endpoint. It also identifies the user’s company, so nobody sees another tenant’s data.',
          },
          code: {
            es: 'token inválido  → 401 Unauthorized\nrol sin permiso → 403 Forbidden\ntodo en orden   → continúa',
            en: 'invalid token   → 401 Unauthorized\nrole not allowed → 403 Forbidden\nall good        → continue',
          },
        },
        {
          from: 'security',
          to: 'service',
          label: { es: 'caso de uso', en: 'use case' },
          title: { es: 'Entra al microservicio sin bloquearlo', en: 'It enters the service without blocking it' },
          text: {
            es: 'El controlador es un adaptador de entrada: traduce HTTP y llama a un puerto. Con WebFlux, el hilo no se queda esperando y puede atender otras peticiones mientras llegan los datos.',
            en: 'The controller is an inbound adapter: it translates HTTP and calls a port. With WebFlux the thread doesn’t sit waiting, so it can serve other requests while the data arrives.',
          },
          code: 'interface ListProjects {\n  Flux<Project> byCompany(CompanyId id);\n}',
        },
        {
          from: 'service',
          to: 'cache',
          label: { es: '¿ya está?', en: 'cached?' },
          title: { es: 'Primero se busca en Redis', en: 'Redis is checked first' },
          text: {
            es: 'Las consultas de proyectos y empresas se repiten mucho. Si la respuesta ya está en caché, se devuelve de una vez y la base de datos ni se entera.',
            en: 'Project and company queries repeat a lot. If the answer is already cached, it goes straight back and the database never hears about it.',
          },
          code: {
            es: 'clave  projects:company:42\nHIT    → se responde de una vez\nMISS   → se va a la base de datos',
            en: 'key    projects:company:42\nHIT    → answer right away\nMISS   → go to the database',
          },
        },
        {
          from: 'service',
          to: 'db',
          label: { es: 'solo si no está', en: 'only on a miss' },
          title: { es: 'Si no está, se consulta y se guarda', en: 'On a miss, query it and store it' },
          text: {
            es: 'Un adaptador de salida consulta los datos y deja el resultado en Redis. La siguiente persona que pida lo mismo ya lo encuentra listo.',
            en: 'An outbound adapter fetches the data and leaves the result in Redis. The next person asking for the same thing finds it ready.',
          },
          code: '@Cacheable("projects")\nFlux<Project> findByCompany(CompanyId id)',
        },
        {
          from: 'service',
          to: 'front',
          kind: 'response',
          label: same('200 OK + JSON'),
          title: { es: 'El frontend recibe el JSON', en: 'The frontend receives the JSON' },
          text: {
            es: 'La respuesta trae solo los proyectos de la empresa del usuario, y la pantalla los muestra.',
            en: 'The response carries only the projects of the user’s company, and the screen renders them.',
          },
          code: 'HTTP/1.1 200 OK\n\n[\n  { "id": 7, "name": "Portal web" }\n]',
        },
      ],
    },
    {
      id: 'write',
      method: 'POST',
      path: '/api/v1/projects',
      title: { es: 'Crear un proyecto', en: 'Create a project' },
      actors: [
        { id: 'front', name: same('Frontend'), tech: 'HTTP + JSON' },
        security,
        { id: 'service', name: { es: 'Proyectos', en: 'Projects' }, tech: 'Spring Boot' },
        { id: 'queue', name: { es: 'Mensajería', en: 'Messaging' }, tech: 'RabbitMQ' },
        { id: 'other', name: { es: 'Otro servicio', en: 'Other service' }, tech: 'Spring Boot' },
      ],
      steps: [
        {
          from: 'front',
          to: 'security',
          label: same('POST + JWT'),
          title: { es: 'El frontend envía el formulario', en: 'The frontend submits the form' },
          text: {
            es: 'Los datos del proyecto viajan como JSON, junto al token del usuario.',
            en: 'The project data travels as JSON, along with the user’s token.',
          },
          code: 'POST /api/v1/projects HTTP/1.1\nAuthorization: Bearer eyJhbGciOi…\n\n{ "name": "Portal web" }',
        },
        {
          from: 'security',
          to: 'security',
          label: { es: '¿puede crear?', en: 'can create?' },
          title: { es: 'Crear pide su propio permiso', en: 'Creating needs its own permission' },
          text: {
            es: 'El control de acceso va por endpoint: alguien puede tener permiso para ver proyectos y no para crearlos.',
            en: 'Access control is per endpoint: someone may be allowed to view projects but not to create them.',
          },
          code: {
            es: 'GET  /projects → rol con lectura\nPOST /projects → rol con escritura',
            en: 'GET  /projects → role with read access\nPOST /projects → role with write access',
          },
        },
        {
          from: 'security',
          to: 'service',
          label: { es: 'caso de uso', en: 'use case' },
          title: { es: 'El dominio aplica las reglas', en: 'The domain applies the rules' },
          text: {
            es: 'Con arquitectura hexagonal, las reglas del negocio no saben de HTTP, de bases de datos ni de RabbitMQ. Lo sensible se cifra con AES antes de guardarse.',
            en: 'With hexagonal architecture, business rules know nothing about HTTP, databases or RabbitMQ. Sensitive data is AES-encrypted before it is stored.',
          },
          code: {
            es: 'adaptador HTTP → puerto → dominio\ndominio → puerto → adaptador de datos\ndominio → puerto → adaptador RabbitMQ',
            en: 'HTTP adapter → port → domain\ndomain → port → data adapter\ndomain → port → RabbitMQ adapter',
          },
        },
        {
          from: 'service',
          to: 'queue',
          kind: 'async',
          label: same('project.created'),
          title: { es: 'Se avisa que hay un proyecto nuevo', en: 'It announces the new project' },
          text: {
            es: 'El servicio publica un evento en RabbitMQ. No llama a los demás servicios ni necesita saber cuáles lo van a escuchar.',
            en: 'The service publishes an event to RabbitMQ. It doesn’t call the other services or need to know which ones are listening.',
          },
          code: '{\n  "event": "project.created",\n  "projectId": 7,\n  "companyId": 42\n}',
        },
        {
          from: 'service',
          to: 'front',
          kind: 'response',
          label: same('201 Created'),
          title: { es: 'El frontend ya tiene su respuesta', en: 'The frontend already has its answer' },
          text: {
            es: 'La pantalla no espera a que terminen los otros servicios: el proyecto ya existe y se puede mostrar.',
            en: 'The screen doesn’t wait for the other services to finish: the project exists and can be shown.',
          },
          code: 'HTTP/1.1 201 Created\nLocation: /api/v1/projects/7',
        },
        {
          from: 'queue',
          to: 'other',
          kind: 'async',
          label: { es: 'consume el evento', en: 'consumes event' },
          title: { es: 'Los demás servicios reaccionan a su ritmo', en: 'Other services react at their own pace' },
          text: {
            es: 'Cada microservicio interesado toma el evento y hace su parte. Si está ocupado, el mensaje lo espera en la cola.',
            en: 'Each interested microservice picks up the event and does its part. If it’s busy, the message waits in the queue.',
          },
          code: '@RabbitListener(queues = "projects")\nvoid on(ProjectCreated event) { … }',
        },
      ],
    },
    {
      id: 'mock',
      method: 'MOCK',
      path: '/api/v1/projects',
      title: { es: 'Integrar el frontend sin esperar', en: 'Integrate the frontend without waiting' },
      actors: [
        { id: 'front', name: { es: 'Equipo frontend', en: 'Frontend team' }, tech: 'HTTP + JSON' },
        { id: 'mock', name: { es: 'Mock dinámico', en: 'Dynamic mock' }, tech: 'API' },
        { id: 'back', name: { es: 'Backend real', en: 'Real backend' }, tech: 'Spring Boot' },
      ],
      steps: [
        {
          from: 'back',
          to: 'mock',
          label: { es: 'rutas y respuestas', en: 'routes and responses' },
          title: { es: 'Publico un mock antes que el endpoint', en: 'I ship a mock before the endpoint' },
          text: {
            es: 'El mock tiene las mismas rutas y la misma forma de respuesta que tendrá la API real.',
            en: 'The mock has the same routes and the same response shape the real API will have.',
          },
          code: 'GET  /api/v1/projects → 200 [ … ]\nPOST /api/v1/projects → 201 { … }',
        },
        {
          from: 'front',
          to: 'mock',
          label: same('GET /projects'),
          title: { es: 'El frontend trabaja contra el mock', en: 'The frontend works against the mock' },
          text: {
            es: 'El equipo arma sus pantallas con peticiones HTTP de verdad, mientras yo sigo construyendo el backend.',
            en: 'The team builds its screens with real HTTP requests while I keep building the backend.',
          },
          code: 'API_URL=https://mock.example.dev',
        },
        {
          from: 'mock',
          to: 'front',
          kind: 'response',
          label: same('200 OK (mock)'),
          title: { es: 'La respuesta cambia según lo que pidan', en: 'The response depends on the request' },
          text: {
            es: 'Por ser dinámico, el mock no devuelve siempre lo mismo. Así se prueban también los casos difíciles, como una lista vacía o un error.',
            en: 'Being dynamic, the mock doesn’t always return the same thing, so hard cases such as an empty list or an error can be tested too.',
          },
          code: {
            es: 'con proyectos → 200 [ … ]\nsin proyectos → 200 [ ]\nsin permiso   → 403',
            en: 'with projects    → 200 [ … ]\nwithout projects → 200 [ ]\nnot allowed      → 403',
          },
        },
        {
          from: 'front',
          to: 'back',
          label: { es: 'misma petición, API real', en: 'same request, real API' },
          title: { es: 'Se cambia el mock por la API real', en: 'The mock is swapped for the real API' },
          text: {
            es: 'Cuando el endpoint está listo, basta con apuntar a la API real. Como las rutas y las respuestas son iguales, las pantallas siguen funcionando.',
            en: 'Once the endpoint is ready, they point to the real API. Routes and responses are the same, so the screens keep working.',
          },
          code: '- API_URL=https://mock.example.dev\n+ API_URL=https://api.example.dev',
        },
      ],
    },
    {
      id: 'deploy',
      method: 'PUSH',
      path: 'azure-pipelines.yml',
      title: { es: 'Llevar un cambio a producción', en: 'Take a change to production' },
      actors: [
        { id: 'repo', name: { es: 'Repositorio', en: 'Repository' }, tech: 'Git' },
        { id: 'build', name: { es: 'Compilación', en: 'Build' }, tech: 'Azure DevOps' },
        { id: 'test', name: { es: 'Pruebas', en: 'Tests' }, tech: 'Azure DevOps' },
        { id: 'prod', name: { es: 'Despliegue', en: 'Deployment' }, tech: 'Azure DevOps' },
      ],
      steps: [
        {
          from: 'repo',
          to: 'build',
          label: same('git push'),
          title: { es: 'Subir un cambio dispara el pipeline', en: 'Pushing a change triggers the pipeline' },
          text: { es: 'Azure DevOps toma el cambio y compila el servicio, sin pasos manuales.', en: 'Azure DevOps picks up the change and builds the service, with no manual steps.' },
          code: 'trigger:\n  - main\nstages: [build, test, deploy]',
        },
        {
          from: 'build',
          to: 'test',
          label: { es: 'compila', en: 'build passes' },
          title: { es: 'Si compila, corren las pruebas', en: 'If it builds, the tests run' },
          text: { es: 'Un cambio que rompe algo se detiene aquí y no llega a los usuarios.', en: 'A change that breaks something stops here and never reaches users.' },
          code: { es: 'pruebas en rojo  → se detiene\npruebas en verde → continúa', en: 'tests fail → stop\ntests pass → continue' },
        },
        {
          from: 'test',
          to: 'prod',
          label: { es: 'pruebas en verde', en: 'tests pass' },
          title: { es: 'Se despliega solo', en: 'It deploys itself' },
          text: {
            es: 'La nueva versión sale con el mismo proceso cada vez. Por eso las entregas eran más rápidas y confiables.',
            en: 'The new version ships through the same process every time. That is what made releases faster and more reliable.',
          },
          code: 'build ✓  test ✓  deploy ✓',
        },
      ],
    },
  ],
}

const sigma: CaseStudy = {
  jobId: 'sigma',
  intro: {
    es: 'Aquí hice los dos lados: el backend en Spring Boot y el frontend en React. Estos son los caminos que seguía la información entre ellos.',
    en: 'Here I built both sides: the Spring Boot backend and the React frontend. These are the paths the data took between them.',
  },
  flows: [
    {
      id: 'payroll',
      method: 'GET',
      path: '/api/v1/payroll/{period}',
      title: { es: 'Ver la nómina de un periodo', en: 'View the payroll for a period' },
      actors: [
        { id: 'ui', name: same('Frontend'), tech: 'React + Vite' },
        security,
        { id: 'app', name: { es: 'Caso de uso', en: 'Use case' }, tech: 'Spring Boot' },
        { id: 'domain', name: { es: 'Dominio', en: 'Domain' }, tech: 'Java' },
        database,
      ],
      steps: [
        {
          from: 'ui',
          to: 'ui',
          label: { es: 'vista por rol', en: 'role-based view' },
          title: { es: 'React arma la vista según el rol', en: 'React builds the view for the role' },
          text: {
            es: 'Cada persona ve solo las pantallas de su rol. Se arman con la librería de componentes que hice en Tailwind CSS y el código está separado por dominios del negocio.',
            en: 'Each person only sees the screens for their role. They are built with the component library I made in Tailwind CSS, and the code is split by business domain.',
          },
          code: 'src/\n  maintenance/\n  telemetry/\n  payments/',
        },
        {
          from: 'ui',
          to: 'security',
          label: same('GET + JWT'),
          title: { es: 'Se pide la nómina con el token', en: 'Payroll is requested with the token' },
          text: {
            es: 'Ocultar un botón no protege nada, así que el backend vuelve a comprobar el JWT y el rol antes de entregar datos de pagos o empleados.',
            en: 'Hiding a button protects nothing, so the backend checks the JWT and the role again before returning any payment or employee data.',
          },
          code: 'GET /api/v1/payroll/2023-06 HTTP/1.1\nAuthorization: Bearer eyJhbGciOi…',
        },
        {
          from: 'security',
          to: 'app',
          label: { es: 'autorizado', en: 'authorized' },
          title: { es: 'El caso de uso coordina', en: 'The use case coordinates' },
          text: {
            es: 'En Clean Architecture cada capa tiene un trabajo. Esta decide qué hay que hacer y en qué orden, pero no contiene las reglas.',
            en: 'In Clean Architecture each layer has one job. This one decides what needs to happen and in what order, but holds no rules.',
          },
          code: 'class GetPayroll {\n  Payroll execute(Period period) { … }\n}',
        },
        {
          from: 'app',
          to: 'db',
          label: { es: 'lee el periodo', en: 'reads the period' },
          title: { es: 'Se leen los datos del periodo', en: 'The period’s data is read' },
          text: {
            es: 'El caso de uso los pide por una interfaz, sin conocer la base de datos. Gracias a eso el backend se podía probar aislado, sin dependencias externas.',
            en: 'The use case asks through an interface, without knowing the database. That is what let the backend be tested in isolation, with no external dependencies.',
          },
          code: 'interface PayrollRepository {\n  Payroll findBy(Period period);\n}',
        },
        {
          from: 'app',
          to: 'domain',
          label: { es: 'reglas de pago', en: 'pay rules' },
          title: { es: 'El dominio pone las reglas', en: 'The domain holds the rules' },
          text: {
            es: 'Las reglas de horas y pagos viven en Java puro. Es la capa que cubrí completa con pruebas en JUnit 5 y Mockito.',
            en: 'The rules for hours and payments live in plain Java. This is the layer I covered entirely with JUnit 5 and Mockito tests.',
          },
          code: '@Test\nvoid paysOnlyWorkedHours() { … }',
        },
        {
          from: 'app',
          to: 'ui',
          kind: 'response',
          label: same('200 OK + JSON'),
          title: { es: 'React muestra la nómina', en: 'React shows the payroll' },
          text: {
            es: 'El JSON llega al frontend y los componentes de la librería lo convierten en una tabla.',
            en: 'The JSON reaches the frontend and the library components turn it into a table.',
          },
          code: 'HTTP/1.1 200 OK\n\n{ "period": "2023-06", "workers": [ … ] }',
        },
      ],
    },
    {
      id: 'batch',
      method: 'JOB',
      path: 'payrollJob',
      title: { es: 'Calcular la nómina automáticamente', en: 'Calculate payroll automatically' },
      actors: [
        { id: 'ui', name: same('Frontend'), tech: 'React + Vite' },
        { id: 'api', name: same('API'), tech: 'Spring Boot' },
        { id: 'batch', name: { es: 'Proceso', en: 'Job' }, tech: 'Spring Batch' },
        { id: 'domain', name: { es: 'Dominio', en: 'Domain' }, tech: 'Java' },
        database,
      ],
      steps: [
        {
          from: 'batch',
          to: 'batch',
          label: { es: 'hora programada', en: 'scheduled time' },
          title: { es: 'El proceso arranca solo', en: 'The job starts by itself' },
          text: {
            es: 'Antes, la nómina se calculaba a mano. Con Spring Batch, el cálculo empieza a la hora programada sin que nadie lo pida.',
            en: 'Payroll used to be calculated by hand. With Spring Batch, the calculation starts at its scheduled time without anyone asking.',
          },
          code: { es: 'reader    → horas trabajadas\nprocessor → cálculo del pago\nwriter    → nómina del periodo', en: 'reader    → worked hours\nprocessor → pay calculation\nwriter    → payroll for the period' },
        },
        {
          from: 'batch',
          to: 'db',
          label: { es: 'lee las horas', en: 'reads the hours' },
          title: { es: 'Lee las horas por bloques', en: 'It reads the hours in chunks' },
          text: {
            es: 'Los registros se procesan por grupos, no todos a la vez, para no llenar la memoria.',
            en: 'Records are processed in groups rather than all at once, to keep memory under control.',
          },
          code: '.<WorkedHours, Payment>chunk(100, tx)',
        },
        {
          from: 'batch',
          to: 'domain',
          label: { es: 'calcula', en: 'calculates' },
          title: { es: 'Usa las mismas reglas del dominio', en: 'It uses the same domain rules' },
          text: {
            es: 'El proceso no tiene su propia versión del cálculo: llama al dominio, así que el resultado es el mismo en todo el sistema.',
            en: 'The job has no calculation of its own: it calls the domain, so the result is the same across the whole system.',
          },
          code: 'Payment pay = payroll.calculate(hours);',
        },
        {
          from: 'batch',
          to: 'db',
          label: { es: 'guarda la nómina', en: 'saves the payroll' },
          title: { es: 'Guarda el resultado', en: 'It saves the result' },
          text: {
            es: 'Cada bloque se guarda completo. Si algo falla, se sabe en qué punto quedó el proceso.',
            en: 'Each chunk is saved as a whole. If something fails, you know where the job stopped.',
          },
          code: { es: 'bloque 1 ✓  bloque 2 ✓  bloque 3 ✓', en: 'chunk 1 ✓  chunk 2 ✓  chunk 3 ✓' },
        },
        {
          from: 'ui',
          to: 'api',
          label: same('GET + JWT'),
          title: { es: 'El frontend la consulta después', en: 'The frontend asks for it later' },
          text: {
            es: 'Cuando alguien abre la nómina, el cálculo ya está hecho. La API solo tiene que leerlo.',
            en: 'When someone opens the payroll, the calculation is already done. The API only has to read it.',
          },
          code: 'GET /api/v1/payroll/2023-06 HTTP/1.1',
        },
        {
          from: 'api',
          to: 'ui',
          kind: 'response',
          label: same('200 OK'),
          title: { es: 'La nómina aparece lista', en: 'The payroll shows up ready' },
          text: {
            es: 'La persona encargada revisa el resultado en pantalla en lugar de armarlo a mano.',
            en: 'The person in charge reviews the result on screen instead of putting it together by hand.',
          },
          code: 'HTTP/1.1 200 OK\n\n{ "period": "2023-06", "status": "CALCULATED" }',
        },
      ],
    },
    {
      id: 'lambda',
      method: 'POST',
      path: '/api/v1/processes',
      title: { es: 'Ejecutar un proceso bajo demanda', en: 'Run a process on demand' },
      actors: [
        { id: 'ui', name: same('Frontend'), tech: 'React + Vite' },
        { id: 'api', name: same('API'), tech: 'Spring Boot' },
        { id: 'lambda', name: { es: 'Función', en: 'Function' }, tech: 'AWS Lambda' },
      ],
      steps: [
        {
          from: 'ui',
          to: 'api',
          label: same('POST + JWT'),
          title: { es: 'Alguien pide el proceso', en: 'Someone requests the process' },
          text: { es: 'El frontend llama a la API como en cualquier otra operación. No sabe que detrás hay una función.', en: 'The frontend calls the API like in any other operation. It doesn’t know there is a function behind it.' },
          code: 'POST /api/v1/processes HTTP/1.1\nAuthorization: Bearer eyJhbGciOi…',
        },
        {
          from: 'api',
          to: 'lambda',
          label: { es: 'invoca la función', en: 'invokes the function' },
          title: { es: 'El backend despierta la función', en: 'The backend wakes up the function' },
          text: { es: 'Este trabajo se usa solo de vez en cuando, así que no necesita un servidor encendido todo el día.', en: 'This work only runs now and then, so it doesn’t need a server that is on all day.' },
          code: 'lambda.invoke(request);',
        },
        {
          from: 'lambda',
          to: 'lambda',
          label: { es: 'ejecuta y se apaga', en: 'runs, then stops' },
          title: { es: 'Trabaja y se apaga', en: 'It does the work and shuts down' },
          text: { es: 'AWS cobra solo el tiempo de ejecución. Así bajó el costo de infraestructura.', en: 'AWS only charges for execution time. That is how infrastructure costs went down.' },
          code: { es: 'en ejecución → se paga\nen reposo    → no se paga', en: 'running → you pay\nidle    → you don’t' },
        },
        {
          from: 'lambda',
          to: 'api',
          kind: 'response',
          label: { es: 'resultado', en: 'result' },
          title: { es: 'Devuelve el resultado', en: 'It returns the result' },
          text: { es: 'La función le entrega el resultado al backend, que lo convierte en la respuesta de la API.', en: 'The function hands the result to the backend, which turns it into the API response.' },
          code: '{ "status": "DONE" }',
        },
        {
          from: 'api',
          to: 'ui',
          kind: 'response',
          label: same('200 OK'),
          title: { es: 'El frontend lo muestra', en: 'The frontend shows it' },
          text: { es: 'Para quien usa el sistema es una petición más.', en: 'For the person using the system it’s just another request.' },
          code: 'HTTP/1.1 200 OK',
        },
      ],
    },
    {
      id: 'deploy',
      method: 'PUSH',
      path: 'feature/*',
      title: { es: 'Probar y desplegar un cambio', en: 'Test and deploy a change' },
      actors: [
        { id: 'branch', name: { es: 'Rama', en: 'Branch' }, tech: 'Git' },
        { id: 'unit', name: { es: 'Unitarias', en: 'Unit tests' }, tech: 'JUnit 5 + Mockito' },
        { id: 'integration', name: { es: 'Integración', en: 'Integration' }, tech: 'Testcontainers' },
        { id: 'image', name: { es: 'Imagen', en: 'Image' }, tech: 'Docker' },
        { id: 'prod', name: { es: 'Despliegue', en: 'Deployment' }, tech: 'Dokploy' },
      ],
      steps: [
        {
          from: 'branch',
          to: 'unit',
          label: same('git push'),
          title: { es: 'Cada funcionalidad va en su rama', en: 'Each feature gets its own branch' },
          text: { es: 'Al subirla corren las pruebas unitarias. Las dependencias se simulan con Mockito, así que solo se prueba la lógica.', en: 'Pushing it runs the unit tests. Dependencies are mocked with Mockito, so only the logic is tested.' },
          code: 'git push origin feature/payroll',
        },
        {
          from: 'unit',
          to: 'integration',
          label: { es: 'lógica en verde', en: 'logic passes' },
          title: { es: 'Luego se prueba con servicios reales', en: 'Then it’s tested with real services' },
          text: { es: 'Testcontainers levanta en Docker lo que la prueba necesita y lo borra al terminar. No depende de ningún ambiente compartido.', en: 'Testcontainers spins up what the test needs in Docker and removes it afterwards. No shared environment required.' },
          code: '@Testcontainers\nclass PayrollIntegrationTest { … }',
        },
        {
          from: 'integration',
          to: 'image',
          label: { es: 'todo en verde', en: 'all passing' },
          title: { es: 'Se empaqueta en Docker', en: 'It’s packaged with Docker' },
          text: { es: 'La aplicación queda en una imagen que corre igual en cualquier lugar.', en: 'The application ends up in an image that runs the same everywhere.' },
          code: 'docker build -t payroll .',
        },
        {
          from: 'image',
          to: 'prod',
          label: { es: 'despliega', en: 'deploys' },
          title: { es: 'Dokploy la publica', en: 'Dokploy releases it' },
          text: { es: 'El cambio recorre todo el camino, desde la rama hasta el servidor, con el mismo proceso cada vez.', en: 'The change travels all the way from the branch to the server through the same process every time.' },
          code: 'test ✓  image ✓  deploy ✓',
        },
      ],
    },
  ],
}

export const caseStudies: CaseStudy[] = [avantech, sigma]
