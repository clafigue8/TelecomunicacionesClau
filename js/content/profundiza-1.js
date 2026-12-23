// Lecturas a fondo de la fase 7 (parte 1: temas 38 a 43). Se añaden al final de la teoría de cada módulo.
// Bloques interactivos: <details class="pensar"> (pregunta que se abre al tocarla), <div class="lab-box"> (práctica guiada)
// y <div class="recuerda"> (resumen para repasar).
export const PROFUNDIZA_1 = {
  m38: `
<h3 class="prof">A fondo: cómo diagnostica un técnico de verdad</h3>
<p>Cuando «no hay red», el error más común es empezar por lo complicado. Un técnico con experiencia sube por las capas del modelo OSI como quien revisa una casa sin luz: primero mira si el enchufe está conectado, luego el breaker, y al final llama a la compañía eléctrica. En redes eso se llama <b>diagnóstico de abajo hacia arriba</b> (<i>bottom-up</i>).</p>
<ol>
<li><b>Capa 1, física:</b> ¿hay luz en el puerto? ¿el cable es el correcto y mide menos de 100 m? ¿el módulo óptico coincide con la fibra?</li>
<li><b>Capa 2, enlace:</b> ¿el puerto está <code>up/up</code>? ¿la VLAN es la correcta? ¿hay errores CRC o colisiones?</li>
<li><b>Capa 3, red:</b> ¿el equipo tiene IP, máscara y puerta de enlace correctas? ¿llega el ping a la puerta de enlace?</li>
<li><b>Capas superiores:</b> ¿resuelve nombres (DNS)? ¿un firewall o una ACL bloquea el puerto de la aplicación?</li>
</ol>
<details class="pensar"><summary>🤔 Piensa: un usuario dice que «no tiene Internet», pero su ping a 8.8.8.8 funciona. ¿Dónde buscas?</summary>
<p>Si el ping a una IP de Internet responde, las capas 1, 2 y 3 están bien hasta afuera. El problema está más arriba: lo más probable es el <b>DNS</b> (no traduce nombres a IP). Pruébalo con <code>nslookup google.com</code> o haciendo ping a un nombre en lugar de a una IP.</p></details>

<h4>Leer los dos estados de una interfaz</h4>
<p>El comando <code>show ip interface brief</code> muestra dos columnas que conviene leer juntas. La primera (<b>Status</b>) es la capa 1 y la segunda (<b>Protocol</b>) es la capa 2.</p>
<table class="t"><tr><th>Status / Protocol</th><th>Qué está pasando</th><th>Qué haces</th></tr>
<tr><td>up / up</td><td>Todo bien en capas 1 y 2</td><td>Si falla algo, busca en capa 3</td></tr>
<tr><td>administratively down / down</td><td>Alguien escribió <code>shutdown</code></td><td><code>no shutdown</code></td></tr>
<tr><td>down / down</td><td>No hay señal: cable desconectado, roto o el otro extremo apagado</td><td>Revisa el cable y el otro equipo</td></tr>
<tr><td>up / down</td><td>Hay señal pero no se entienden: encapsulación distinta, reloj en una serie, problema de keepalive</td><td>Compara la configuración de ambos lados</td></tr>
<tr><td>down / down (err-disabled)</td><td>El switch apagó el puerto por seguridad (port security, BPDU Guard)</td><td>Corrige la causa, luego <code>shutdown</code> y <code>no shutdown</code></td></tr></table>

<h4>Los contadores que delatan un problema físico</h4>
<p>En <code>show interfaces</code> aparecen contadores que parecen ruido, pero cada uno cuenta una historia:</p>
<ul>
<li><b>CRC</b> (<i>cyclic redundancy check</i>): tramas que llegaron dañadas. Casi siempre es el cable, un conector mal ponchado o interferencia eléctrica (un cable UTP pasando junto a un motor o un transformador).</li>
<li><b>Runts</b>: tramas de menos de 64 bytes. <b>Giants</b>: de más de 1518 bytes. Suelen venir de colisiones o de una tarjeta de red dañada.</li>
<li><b>Collisions</b> y sobre todo <b>late collisions</b>: en una red conmutada moderna no deberían existir. Si aparecen, casi seguro hay un <b>desajuste de dúplex</b>: un lado en full y el otro en half.</li>
<li><b>Input errors</b> que crecen sin parar: problema físico activo. Si el número es alto pero ya no crece, puede ser algo viejo: limpia los contadores con <code>clear counters</code> y vuelve a mirar en unos minutos.</li>
</ul>
<details class="pensar"><summary>🤔 Piensa: un enlace funciona, pero lento y con late collisions en un solo lado. ¿Qué pasó?</summary>
<p>Un lado está fijo en <b>full dúplex</b> (por ejemplo con <code>duplex full</code> y <code>speed 100</code> puestos a mano) y el otro quedó en autonegociación. Cuando la autonegociación no recibe respuesta, el lado automático cae a <b>half dúplex</b>. El lado en half ve colisiones tardías porque el otro transmite sin esperar. La solución es dejar los dos en <code>auto</code> o fijar los dos igual.</p></details>

<h4>Fibra óptica en la práctica</h4>
<p>Con fibra, el problema más frecuente no es la fibra misma sino la <b>suciedad</b> en el conector: una partícula de polvo en un núcleo de 9 µm tapa buena parte de la luz. Antes de conectar se limpia con un limpiador de un clic. Otros errores típicos: mezclar un módulo multimodo (<i>SX</i>, 850 nm) con fibra monomodo, o tener la transmisión y la recepción cruzadas al revés (Tx con Tx). El comando <code>show interfaces transceiver</code> muestra la potencia óptica recibida: si está por debajo del umbral del módulo, el enlace no levanta.</p>

<div class="lab-box">🧪 <b>Pruébalo en el laboratorio:</b> en el <a href="#lab/switch">laboratorio de switches</a>, entra a SW1 y apaga un enlace con <code>interface gi0/1</code> y <code>shutdown</code>. Mira cómo cambia el dibujo y luego revisa <code>show interfaces status</code>: verás <code>disabled</code>. En SW2 el mismo puerto queda <code>notconnect</code>, porque del otro lado ya no hay señal.</div>

<div class="recuerda"><b>Para recordar</b><ul>
<li>Diagnostica de abajo hacia arriba: cable, puerto, VLAN, IP, aplicación.</li>
<li>up/down significa que hay señal pero los dos extremos no se entienden.</li>
<li>Errores CRC: casi siempre el cable. Late collisions: casi siempre el dúplex.</li>
<li>En fibra, limpia el conector antes de culpar a la fibra.</li>
</ul></div>`,

  m39: `
<h3 class="prof">A fondo: lo que pasa dentro del switch</h3>
<p>Para entender las VLAN conviene saber primero qué hace un switch con cada trama. Un switch aprende: cada vez que recibe una trama, anota en su <b>tabla MAC</b> (<i>MAC address table</i> o <i>CAM table</i>) qué dirección MAC de origen llegó por qué puerto. Luego, para enviar, busca la MAC de destino:</p>
<ul>
<li>Si la conoce, envía la trama solo por ese puerto (<b>reenvío</b>, <i>forwarding</i>).</li>
<li>Si no la conoce, la envía por todos los puertos de la VLAN menos por el que llegó (<b>inundación</b>, <i>flooding</i>).</li>
<li>Si el destino es <code>ffff.ffff.ffff</code> (difusión), también la inunda por toda la VLAN.</li>
</ul>
<p>Las entradas aprendidas caducan a los 300 segundos sin tráfico. Puedes verlas con <code>show mac address-table</code>: cada línea dice VLAN, MAC, tipo (DYNAMIC o STATIC) y puerto.</p>

<h4>Por qué existen las VLAN</h4>
<p>Imagina una empresa con 300 equipos en un solo switch grande. Cada difusión (una petición ARP, un DHCP Discover) llega a los 300. Además, cualquier equipo puede hablar directamente con cualquier otro, incluido el servidor de nóminas. Las VLAN resuelven las dos cosas: separan el tráfico en grupos lógicos (Ventas, Taller, Gerencia, Teléfonos IP) aunque estén en los mismos switches, y obligan a pasar por un router o switch de capa 3 para ir de un grupo a otro, donde se puede filtrar con ACL.</p>
<details class="pensar"><summary>🤔 Piensa: PC1 (VLAN 10) y PC2 (VLAN 20) están en el mismo switch, uno al lado del otro. ¿Puede PC1 hacer ping a PC2 sin router?</summary>
<p>No. Para el switch son dos redes distintas, aunque estén conectados al mismo aparato. La trama de PC1 nunca sale por un puerto de la VLAN 20. Además están en subredes IP distintas (192.168.10.0/24 y 192.168.20.0/24), así que PC1 enviará el paquete a su puerta de enlace. Sin un router (o un switch de capa 3), el ping falla.</p></details>

<h4>La etiqueta 802.1Q, byte por byte</h4>
<p>Cuando una trama cruza un troncal, el switch inserta 4 bytes entre la MAC de origen y el campo de tipo:</p>
<table class="t"><tr><th>Campo</th><th>Tamaño</th><th>Para qué sirve</th></tr>
<tr><td>TPID</td><td>16 bits</td><td>Vale 0x8100 y avisa «esta trama lleva etiqueta»</td></tr>
<tr><td>PCP (prioridad)</td><td>3 bits</td><td>Prioridad de calidad de servicio (CoS 0 a 7); la voz suele ir en 5</td></tr>
<tr><td>DEI</td><td>1 bit</td><td>Marca tramas que se pueden descartar si hay congestión</td></tr>
<tr><td>VLAN ID</td><td>12 bits</td><td>El número de VLAN: 2¹² = 4096 valores, útiles del 1 al 4094</td></tr></table>
<p>Como la trama cambia, el switch recalcula el FCS (la suma de control del final). Al salir por un puerto de acceso, quita la etiqueta: el PC nunca se entera de que existe.</p>

<h4>DTP: la negociación automática que conviene apagar</h4>
<p>Los switches Cisco negocian por sí solos si un enlace será troncal con <b>DTP</b> (<i>Dynamic Trunking Protocol</i>). Esta tabla dice qué resulta según el modo de cada lado:</p>
<table class="t"><tr><th>Lado A \\ Lado B</th><th>dynamic auto</th><th>dynamic desirable</th><th>trunk</th><th>access</th></tr>
<tr><td>dynamic auto</td><td>acceso</td><td>troncal</td><td>troncal</td><td>acceso</td></tr>
<tr><td>dynamic desirable</td><td>troncal</td><td>troncal</td><td>troncal</td><td>acceso</td></tr>
<tr><td>trunk</td><td>troncal</td><td>troncal</td><td>troncal</td><td>no funciona bien</td></tr></table>
<p>El modo por defecto de muchos switches es <code>dynamic auto</code>: si los dos lados están así, el enlace queda en acceso y las VLAN no cruzan. Es un error clásico del examen. En producción se fija todo a mano (<code>switchport mode trunk</code> o <code>access</code>) y se apaga DTP con <code>switchport nonegotiate</code>, porque un atacante podría hacerse pasar por switch y negociar un troncal para ver todas las VLAN (<b>VLAN hopping</b>).</p>
<details class="pensar"><summary>🤔 Piensa: conectas dos switches nuevos sin configurar nada. ¿Pasan las VLAN 10 y 20 entre ellos?</summary>
<p>No. Ambos están en <code>dynamic auto</code>, ninguno pide troncal y el enlace queda como puerto de acceso en la VLAN 1. Solo la VLAN 1 cruza. Basta con poner <code>switchport mode trunk</code> en uno de los dos lados (el otro, en auto, acepta), aunque lo correcto es ponerlo en los dos.</p></details>

<h4>EtherChannel: dos cables que se comportan como uno</h4>
<p>Si unes dos switches con dos cables, Spanning Tree bloquea uno para evitar el bucle: pagas dos enlaces y usas uno. EtherChannel agrupa hasta 8 enlaces iguales en una sola interfaz lógica (<code>Port-channel</code>). Spanning Tree ve un único enlace, así que no bloquea nada, y el tráfico se reparte entre los cables según un cálculo (<i>hash</i>) con las MAC o IP de origen y destino. Si un cable se corta, el resto sigue funcionando sin que nadie lo note.</p>
<table class="t"><tr><th>Protocolo</th><th>Modos</th><th>Se forma si…</th></tr>
<tr><td>LACP (estándar IEEE 802.3ad)</td><td>active, passive</td><td>al menos un lado es active</td></tr>
<tr><td>PAgP (de Cisco)</td><td>desirable, auto</td><td>al menos un lado es desirable</td></tr>
<tr><td>Estático</td><td>on</td><td>los dos lados están en on</td></tr></table>
<p>Para que los puertos entren al grupo deben coincidir en velocidad, dúplex, modo (acceso o troncal), VLAN nativa y VLAN permitidas. La configuración que pongas en la interfaz <code>Port-channel</code> se copia a sus miembros.</p>

<div class="lab-box">🧪 <b>Pruébalo en el laboratorio:</b> en el <a href="#lab/switch">laboratorio de switches</a> crea las VLAN, configura los puertos de acceso y haz las misiones 1 a 3. Después de la misión 3 mira <code>show spanning-tree vlan 10</code> en SW1: uno de los dos enlaces aparece <code>Altn BLK</code>. Haz la misión 5 (EtherChannel) y vuelve a mirar: ahora solo verás <code>Po1</code>, y nada bloqueado.</div>

<div class="recuerda"><b>Para recordar</b><ul>
<li>Cada VLAN es un dominio de difusión y una subred IP. Entre VLAN se pasa enrutando.</li>
<li>La etiqueta 802.1Q mide 4 bytes y su VLAN ID tiene 12 bits.</li>
<li>Dos lados en <code>dynamic auto</code> no forman troncal.</li>
<li>LACP: active + active o active + passive. PAgP: desirable + desirable o desirable + auto.</li>
</ul></div>`,

  m40: `
<h3 class="prof">A fondo: el árbol, paso a paso</h3>
<p>Spanning Tree parece complicado, pero se reduce a cuatro preguntas que cada switch se hace en orden. Vamos a resolverlas con la red del laboratorio: SW1 (MAC <code>0050.0f11.aa01</code>) y SW2 (MAC <code>000a.4122.bb02</code>), unidos por Gi0/1 y Gi0/2, todos con prioridad 32768.</p>

<h4>Pregunta 1: ¿quién es la raíz?</h4>
<p>Los switches intercambian mensajes llamados <b>BPDU</b> cada 2 segundos. Al principio cada uno se cree raíz. Al comparar, gana el <b>Bridge ID</b> más bajo: primero se compara la prioridad (con la VLAN sumada) y, si empatan, la MAC.</p>
<p>En la VLAN 10 los dos tienen 32768 + 10 = 32778. Empate. Se compara la MAC: <code>000a…</code> es menor que <code>0050…</code>, así que <b>SW2 gana</b>, aunque nadie lo eligió. Por eso en una red real se fija la raíz a mano: el switch más viejo (con la MAC más baja) suele ser el peor candidato.</p>
<details class="pensar"><summary>🤔 Piensa: pones <code>spanning-tree vlan 10 priority 4096</code> en SW1. ¿Quién es la raíz ahora en la VLAN 10? ¿Y en la VLAN 20?</summary>
<p>En la VLAN 10, SW1 tiene 4096 + 10 = 4106 y SW2 sigue con 32778: <b>SW1 es la raíz</b>. En la VLAN 20 no cambiaste nada, así que sigue ganando SW2 por su MAC. Esa es la gracia de PVST+: puedes tener una raíz distinta por VLAN y repartir la carga entre los enlaces.</p></details>

<h4>Pregunta 2: ¿cuál es mi mejor camino hacia la raíz? (puerto raíz)</h4>
<p>Cada switch que no es raíz elige un único <b>puerto raíz</b> (<i>root port</i>): el que tenga menor coste total hasta la raíz. Los costes por defecto dependen de la velocidad:</p>
<table class="t"><tr><th>Velocidad</th><th>Coste (corto, 802.1D-1998)</th></tr>
<tr><td>10 Mbit/s</td><td>100</td></tr><tr><td>100 Mbit/s (Fast Ethernet)</td><td>19</td></tr>
<tr><td>1 Gbit/s</td><td>4</td></tr><tr><td>10 Gbit/s</td><td>2</td></tr></table>
<p>SW1 tiene dos caminos de coste 4 (Gi0/1 y Gi0/2). Empate otra vez. Los desempates, en orden, son: menor Bridge ID del vecino, menor <b>prioridad de puerto</b> del vecino (128 por defecto) y menor <b>número de puerto</b> del vecino. Gana Gi0/1, porque el puerto del otro lado es el 128.25 y el de Gi0/2 es el 128.26.</p>

<h4>Pregunta 3: en cada enlace, ¿quién reenvía? (puerto designado)</h4>
<p>En cada segmento hay exactamente un <b>puerto designado</b>: el del switch más cercano a la raíz. Todos los puertos de la raíz son designados. Los puertos hacia los PC también son designados.</p>

<h4>Pregunta 4: ¿qué sobra? (puerto alternativo)</h4>
<p>El puerto que no es ni raíz ni designado se bloquea. En RSTP se llama <b>alternativo</b> (<i>alternate</i>) y queda en estado <b>discarding</b>: no reenvía datos, pero sigue escuchando BPDU. En nuestro ejemplo es Gi0/2 de SW1. Si Gi0/1 se corta, Gi0/2 pasa a reenviar casi al instante.</p>
<details class="pensar"><summary>🤔 Piensa: ¿por qué no basta con apagar a mano el enlace redundante?</summary>
<p>Porque perderías la ventaja de tenerlo. Si el enlace principal falla a las 3 de la mañana, alguien tendría que levantarse a encender el otro. Spanning Tree lo deja listo y lo activa solo, en segundos con RSTP.</p></details>

<h4>Estados y roles: STP clásico frente a RSTP</h4>
<table class="t"><tr><th>STP clásico (802.1D)</th><th>RSTP (802.1w)</th><th>¿Reenvía datos?</th><th>¿Aprende MAC?</th></tr>
<tr><td>Blocking, Listening</td><td>Discarding</td><td>No</td><td>No</td></tr>
<tr><td>Learning</td><td>Learning</td><td>No</td><td>Sí</td></tr>
<tr><td>Forwarding</td><td>Forwarding</td><td>Sí</td><td>Sí</td></tr></table>
<p>El STP clásico tardaba entre 30 y 50 segundos en activar un puerto (15 s en listening, 15 s en learning y hasta 20 s de max age). RSTP lo hace en uno o dos segundos gracias a un apretón de manos entre vecinos (<i>proposal/agreement</i>) y a los roles de reserva: <b>alternativo</b> (camino de repuesto hacia la raíz) y <b>backup</b> (repuesto en el mismo segmento, raro hoy).</p>

<h4>PortFast y BPDU Guard: protección en los bordes</h4>
<p>Un puerto donde se conecta un PC no puede formar un bucle, así que no tiene sentido hacerle esperar. <b>PortFast</b> lo pone a reenviar al instante (en <code>show spanning-tree</code> aparece como <code>P2p Edge</code>). El riesgo es que alguien conecte ahí un switch: por eso se combina con <b>BPDU Guard</b>, que apaga el puerto (err-disabled) en cuanto recibe una BPDU.</p>
<pre>SW1(config)# interface range fa0/1 - 24
SW1(config-if-range)# spanning-tree portfast
SW1(config-if-range)# spanning-tree bpduguard enable</pre>
<details class="pensar"><summary>🤔 Piensa: un estudiante conecta un switch de casa a la toma de la pared y el puerto de la oficina se apaga. ¿Qué lo apagó y cómo se recupera?</summary>
<p>BPDU Guard: el switch de casa envió BPDU por un puerto marcado como de borde. El puerto queda en <b>err-disabled</b>. Se quita el switch de casa y se recupera con <code>shutdown</code> y <code>no shutdown</code> en la interfaz (o con <code>errdisable recovery cause bpduguard</code> para que vuelva solo tras un tiempo).</p></details>

<div class="lab-box">🧪 <b>Pruébalo en el laboratorio:</b> en el <a href="#lab/switch">laboratorio de switches</a>, tras hacer los troncales, compara <code>show spanning-tree vlan 10</code> en SW1 y SW2. Fíjate en «This bridge is the root», en el puerto con rol <code>Root</code> y en el <code>Altn BLK</code>. Luego haz la misión 4 para que SW1 sea la raíz y mira cómo el bloqueo se mueve a SW2. En el dibujo, el enlace bloqueado se pinta en ámbar.</div>

<div class="recuerda"><b>Para recordar</b><ul>
<li>Raíz: menor Bridge ID (prioridad + VLAN, luego MAC). Fíjala con <code>root primary</code>.</li>
<li>Puerto raíz: menor coste hasta la raíz. Puerto designado: uno por segmento. El resto se bloquea.</li>
<li>Costes: 19 para Fast Ethernet y 4 para Gigabit.</li>
<li>PortFast solo en puertos hacia equipos finales, siempre con BPDU Guard.</li>
</ul></div>`,

  m41: `
<h3 class="prof">A fondo: IPv6 sin miedo</h3>
<p>IPv4 tiene unos 4300 millones de direcciones y se agotaron hace años; por eso existen NAT y las direcciones privadas. IPv6 tiene 2¹²⁸, un número tan grande que se pueden dar millones de redes a cada persona. Lo importante para aprender es que <b>la lógica es la misma que en IPv4</b>: hay una parte de red (prefijo) y una parte de equipo (interfaz). Solo cambian el tamaño y la forma de escribir.</p>

<h4>Practica la abreviación</h4>
<p>Dos reglas: quita los ceros a la izquierda de cada grupo, y cambia <b>una sola</b> racha de grupos en cero por <code>::</code>. Si hay dos rachas, se abrevia la más larga (si empatan, la primera).</p>
<table class="t"><tr><th>Completa</th><th>Abreviada</th></tr>
<tr><td>2001:0db8:0000:0000:0000:0000:0000:0001</td><td>2001:db8::1</td></tr>
<tr><td>fe80:0000:0000:0000:0210:7bff:fe2e:0a3c</td><td>fe80::210:7bff:fe2e:a3c</td></tr>
<tr><td>2001:0db8:0000:0001:0000:0000:0000:0000</td><td>2001:db8:0:1::</td></tr></table>
<details class="pensar"><summary>🤔 Piensa: ¿por qué <code>2001:db8::1::5</code> no es una dirección válida?</summary>
<p>Porque tiene dos <code>::</code>. Al expandirla no se sabría cuántos grupos de ceros van en cada hueco (podrían ser 1 y 4, 2 y 3, etc.). Solo se permite un <code>::</code> por dirección.</p></details>

<h4>Cómo se reparte una dirección global</h4>
<p>Una dirección global (GUA) típica de una empresa se ve así: los primeros 48 bits los asigna el proveedor (<b>prefijo de sitio</b>), los 16 siguientes los usa la empresa para numerar sus subredes (<b>ID de subred</b>) y los últimos 64 identifican la interfaz (<b>ID de interfaz</b>).</p>
<table class="t"><tr><th>Parte</th><th>Bits</th><th>Ejemplo en 2001:db8:acad:10::25/64</th></tr>
<tr><td>Prefijo de sitio</td><td>48</td><td>2001:db8:acad</td></tr>
<tr><td>ID de subred</td><td>16</td><td>10 (la subred de Ventas, por ejemplo)</td></tr>
<tr><td>ID de interfaz</td><td>64</td><td>::25</td></tr></table>
<p>Con 16 bits de subred, una empresa con un /48 tiene 65 536 subredes /64. En IPv6 no se calculan máscaras raras: casi todas las LAN usan <b>/64</b>, porque SLAAC necesita exactamente 64 bits de interfaz. Los enlaces punto a punto entre routers a veces usan /127.</p>
<details class="pensar"><summary>🤔 Piensa: te dan el prefijo 2001:db8:cafe::/48. ¿Cuál sería la subred número 5 y la dirección del router en ella si usas ::1?</summary>
<p>La subred 5 es <code>2001:db8:cafe:5::/64</code> y el router podría ser <code>2001:db8:cafe:5::1</code>. Solo cambias el cuarto grupo, que es el ID de subred.</p></details>

<h4>EUI-64: inventar el ID de interfaz a partir de la MAC</h4>
<p>Un equipo puede crear sus 64 bits de interfaz a partir de su MAC de 48 bits. Se hace en tres pasos. Tomemos la MAC <code>00:10:7B:2E:0A:3C</code>:</p>
<ol>
<li>Se parte en dos mitades: <code>0010:7B</code> y <code>2E:0A3C</code>.</li>
<li>Se inserta <code>FFFE</code> en el medio: <code>0010:7BFF:FE2E:0A3C</code>.</li>
<li>Se invierte el séptimo bit del primer byte (el bit U/L): <code>00</code> es 0000 0000 en binario y pasa a 0000 0010, o sea <code>02</code>. Resultado: <code>0210:7BFF:FE2E:0A3C</code>.</li>
</ol>
<p>La dirección link-local queda <code>fe80::210:7bff:fe2e:a3c</code>. Como la MAC delata al fabricante y permite seguir al equipo, los sistemas operativos actuales usan IDs aleatorios para sus direcciones globales (<i>privacy extensions</i>).</p>

<h4>Cómo consigue un PC su dirección IPv6</h4>
<table class="t"><tr><th>Método</th><th>Qué pasa</th><th>¿Quién da el DNS?</th></tr>
<tr><td>Estática</td><td>Se escribe a mano</td><td>Se escribe a mano</td></tr>
<tr><td>SLAAC</td><td>El router anuncia el prefijo con un mensaje RA; el PC inventa su ID de interfaz</td><td>El RA (opción RDNSS) o nadie</td></tr>
<tr><td>SLAAC + DHCPv6 sin estado</td><td>Dirección por SLAAC; DHCPv6 solo entrega DNS y dominio</td><td>DHCPv6</td></tr>
<tr><td>DHCPv6 con estado</td><td>El servidor asigna la dirección y lleva el registro</td><td>DHCPv6</td></tr></table>
<p>El intercambio básico usa ICMPv6: el PC envía un <b>RS</b> (<i>Router Solicitation</i>) a <code>ff02::2</code> (todos los routers) y el router responde con un <b>RA</b> (<i>Router Advertisement</i>). Antes de usar la dirección, el PC comprueba que nadie más la tenga (<b>DAD</b>, <i>Duplicate Address Detection</i>). En IPv6 no existe ARP: lo reemplaza <b>NDP</b> con los mensajes NS y NA.</p>
<details class="pensar"><summary>🤔 Piensa: un router tiene IPv6 configurado en sus interfaces, pero los PC no reciben dirección por SLAAC. ¿Qué comando falta casi siempre?</summary>
<p><code>ipv6 unicast-routing</code> en modo de configuración global. Sin él, el router no actúa como router IPv6: no reenvía paquetes ni envía mensajes RA, y los PC se quedan solo con su link-local.</p></details>

<div class="recuerda"><b>Para recordar</b><ul>
<li>128 bits, 8 grupos hexadecimales; un solo <code>::</code> por dirección.</li>
<li>GUA 2000::/3, ULA fc00::/7, link-local fe80::/10, multicast ff00::/8. No hay difusión.</li>
<li>Las LAN usan /64. EUI-64: insertar FFFE e invertir el séptimo bit.</li>
<li>SLAAC usa RS y RA; sin <code>ipv6 unicast-routing</code> no hay RA.</li>
</ul></div>`,

  m42: `
<h3 class="prof">A fondo: pensar como un router</h3>
<p>Un router hace una sola cosa, una y otra vez, millones de veces por segundo: mira la IP de destino del paquete, busca en su tabla la ruta que mejor coincide y lo entrega al siguiente salto. Si aprendes a hacer ese ejercicio en papel, entenderás cualquier problema de enrutamiento.</p>

<h4>Ejercicio guiado: ¿por dónde sale cada paquete?</h4>
<p>R1 tiene esta tabla:</p>
<pre>S*  0.0.0.0/0 [1/0] via 203.0.113.1
C   10.1.0.0/16 is directly connected, G0/0
O   10.1.5.0/24 [110/20] via 10.1.0.2
S   10.1.5.128/25 [1/0] via 10.1.0.3
C   203.0.113.0/30 is directly connected, G0/1</pre>
<details class="pensar"><summary>🤔 Paquete hacia 10.1.5.200. ¿Qué ruta usa?</summary>
<p>Coinciden tres: 10.1.0.0/16, 10.1.5.0/24 y 10.1.5.128/25 (que cubre de .128 a .255). Gana la <b>más larga</b>: el /25. Sale hacia 10.1.0.3, aunque OSPF tenga otra ruta. La distancia administrativa no importa aquí porque los prefijos son distintos.</p></details>
<details class="pensar"><summary>🤔 Paquete hacia 10.1.5.20. ¿Qué ruta usa?</summary>
<p>Coinciden el /16 y el /24 (el /25 no, porque .20 está por debajo de .128). Gana el <b>/24 de OSPF</b>: sale hacia 10.1.0.2.</p></details>
<details class="pensar"><summary>🤔 Paquete hacia 172.16.1.1. ¿Qué ruta usa?</summary>
<p>Solo coincide la ruta por defecto 0.0.0.0/0 (coincide con todo, pero es la menos específica). Sale hacia el ISP por 203.0.113.1. Sin esa ruta, el router descartaría el paquete y respondería con un ICMP «destino inalcanzable».</p></details>

<h4>Distancia administrativa: a quién le cree el router</h4>
<p>Si dos fuentes ofrecen <b>el mismo prefijo exacto</b>, el router se queda con la más confiable, la de menor distancia administrativa (AD):</p>
<table class="t"><tr><th>Origen</th><th>AD</th></tr>
<tr><td>Conectada</td><td>0</td></tr><tr><td>Estática</td><td>1</td></tr><tr><td>EIGRP (interna)</td><td>90</td></tr>
<tr><td>OSPF</td><td>110</td></tr><tr><td>RIP</td><td>120</td></tr><tr><td>EIGRP externa</td><td>170</td></tr><tr><td>Desconocida (no se usa)</td><td>255</td></tr></table>
<p>Solo cuando empatan el prefijo y la AD se compara la <b>métrica</b> (el coste dentro del mismo protocolo). Así que el orden de decisión es: 1) prefijo más largo, 2) menor AD, 3) menor métrica.</p>

<h4>Rutas estáticas de respaldo (flotantes)</h4>
<p>Una ruta flotante es una estática con AD inventada más alta que la del protocolo principal. Mientras OSPF funciona, su ruta (AD 110) gana y la estática ni aparece en la tabla. Si OSPF pierde la ruta, la estática «flota» hacia arriba y entra.</p>
<pre>R1(config)# ip route 0.0.0.0 0.0.0.0 198.51.100.1 130</pre>
<details class="pensar"><summary>🤔 Piensa: escribes la ruta flotante con AD 100 en lugar de 130. ¿Qué pasa?</summary>
<p>Como 100 es menor que 110, la estática le gana a OSPF siempre y deja de ser respaldo: todo el tráfico se va por el enlace de reserva. Una ruta flotante tiene que tener una AD <b>mayor</b> que la del protocolo que respalda.</p></details>

<h4>Tipos de ruta estática</h4>
<table class="t"><tr><th>Tipo</th><th>Ejemplo</th><th>Cuándo se usa</th></tr>
<tr><td>Por siguiente salto</td><td>ip route 10.2.0.0 255.255.0.0 10.0.0.2</td><td>Lo normal en Ethernet</td></tr>
<tr><td>Directamente conectada</td><td>ip route 10.2.0.0 255.255.0.0 s0/0/0</td><td>Enlaces punto a punto (serie)</td></tr>
<tr><td>Completa</td><td>ip route 10.2.0.0 255.255.0.0 g0/1 10.0.0.2</td><td>Ethernet con varios vecinos</td></tr>
<tr><td>De host</td><td>ip route 10.2.0.9 255.255.255.255 10.0.0.2</td><td>Un solo equipo (un /32)</td></tr>
<tr><td>Por defecto</td><td>ip route 0.0.0.0 0.0.0.0 10.0.0.2</td><td>Salida a Internet</td></tr>
<tr><td>IPv6</td><td>ipv6 route ::/0 2001:db8::1</td><td>Igual, con prefijos IPv6</td></tr></table>

<h4>El paquete en el camino: qué cambia y qué no</h4>
<p>Cuando un paquete pasa por un router, la IP de origen y de destino <b>no cambian</b> (salvo que haya NAT). Lo que cambia en cada salto es la trama: el router quita la cabecera Ethernet que traía, pone una nueva con su propia MAC como origen y la MAC del siguiente salto como destino (que averigua con ARP), y resta 1 al TTL. Si el TTL llega a 0, descarta el paquete: así se evita que un bucle de rutas lo haga girar para siempre.</p>
<details class="pensar"><summary>🤔 Piensa: PC1 hace ping a un servidor que está tres routers más allá. ¿Qué MAC de destino lleva la trama cuando sale de PC1?</summary>
<p>La MAC de su <b>puerta de enlace</b> (el primer router), no la del servidor. PC1 sabe que el servidor está en otra red, así que le pregunta por ARP la MAC al router y le entrega la trama a él. La IP de destino sí es la del servidor.</p></details>

<div class="lab-box">🧪 <b>Pruébalo en el laboratorio:</b> en el <a href="#lab/switch">laboratorio de switches</a>, después de la misión 7, mira <code>show ip route</code> en R1 antes y después de añadir <code>ip route 0.0.0.0 0.0.0.0 203.0.113.1</code>. Verás aparecer la línea <code>S*</code> y el «Gateway of last resort». En el <a href="#lab/cli">laboratorio de routers</a> puedes practicar rutas entre dos routers.</div>

<div class="recuerda"><b>Para recordar</b><ul>
<li>Orden de decisión: prefijo más largo, luego menor AD, luego menor métrica.</li>
<li>AD: conectada 0, estática 1, OSPF 110, RIP 120.</li>
<li>Una ruta flotante necesita AD mayor que la del protocolo que respalda.</li>
<li>En cada salto cambian las MAC y baja el TTL; las IP no cambian.</li>
</ul></div>`,

  m43: `
<h3 class="prof">A fondo: cómo se hacen amigos los routers OSPF</h3>
<p>OSPF funciona como un grupo de personas que arman juntas un mapa de la ciudad. Primero cada una se presenta a sus vecinos (<b>Hello</b>). Luego intercambian lo que conocen (<b>LSA</b>, anuncios de estado de enlace) hasta que todos tienen el mismo mapa (la <b>LSDB</b>). Por último, cada una calcula por su cuenta el camino más corto con el algoritmo de Dijkstra (<b>SPF</b>).</p>

<h4>Los siete estados, con un ejemplo</h4>
<table class="t"><tr><th>Estado</th><th>Qué está pasando</th></tr>
<tr><td>Down</td><td>No se ha oído nada del vecino</td></tr>
<tr><td>Init</td><td>Llegó un Hello del vecino, pero mi Router ID todavía no aparece en él</td></tr>
<tr><td>2-Way</td><td>Cada uno ve su RID en el Hello del otro. En una red Ethernet, aquí se elige DR y BDR</td></tr>
<tr><td>ExStart</td><td>Deciden quién manda en el intercambio (el de mayor RID) y comparan el MTU</td></tr>
<tr><td>Exchange</td><td>Se envían un resumen de lo que saben (paquetes DBD)</td></tr>
<tr><td>Loading</td><td>Se piden y envían los LSA que faltan (LSR y LSU)</td></tr>
<tr><td>Full</td><td>Los dos tienen la misma base de datos: son adyacentes</td></tr></table>
<details class="pensar"><summary>🤔 Piensa: dos routers se quedan atascados en ExStart. ¿Qué revisas primero?</summary>
<p>El <b>MTU</b> de las interfaces. Si uno tiene 1500 y el otro 1400, se ven en los Hello (llegan a 2-Way), pero al intercambiar la base de datos los paquetes grandes no pasan y se quedan en ExStart o Exchange. Se corrige igualando el MTU o con <code>ip ospf mtu-ignore</code>.</p></details>
<details class="pensar"><summary>🤔 Piensa: en un switch con cuatro routers OSPF, R3 y R4 se quedan en 2-Way entre ellos. ¿Es un error?</summary>
<p>No, es normal. En una red Ethernet (multiacceso), cada router llega a Full solo con el <b>DR</b> y el <b>BDR</b>. Entre dos routers que no son ni DR ni BDR (los llamados <i>DROther</i>), la relación se queda en 2-Way a propósito, para no multiplicar el tráfico.</p></details>

<h4>DR y BDR: el portavoz del grupo</h4>
<p>En Ethernet, si diez routers se hicieran adyacentes todos con todos, habría 45 relaciones y 45 copias de cada cambio. En su lugar se elige un <b>DR</b> (<i>Designated Router</i>) que recibe los cambios y los reparte, y un <b>BDR</b> de reserva. Gana la mayor <b>prioridad OSPF</b> de la interfaz (1 por defecto; 0 significa «nunca seré DR») y, si empatan, el mayor Router ID. La elección no se repite si llega un router mejor: el DR actual se queda hasta que falle o se reinicie el proceso.</p>
<p>Los otros routers envían sus cambios a <code>224.0.0.6</code> (DR y BDR) y el DR los reparte a <code>224.0.0.5</code> (todos los routers OSPF).</p>

<h4>El coste: cómo mide OSPF la distancia</h4>
<p>OSPF calcula el coste de cada interfaz dividiendo un ancho de banda de referencia (100 Mbit/s por defecto) entre el ancho de banda de la interfaz, con un mínimo de 1.</p>
<table class="t"><tr><th>Interfaz</th><th>Coste con referencia de 100 Mbit/s</th><th>Con <code>auto-cost reference-bandwidth 10000</code></th></tr>
<tr><td>Fast Ethernet (100 Mbit/s)</td><td>1</td><td>100</td></tr>
<tr><td>Gigabit Ethernet</td><td>1</td><td>10</td></tr>
<tr><td>10 Gigabit Ethernet</td><td>1</td><td>1</td></tr></table>
<p>Con el valor por defecto, OSPF no distingue entre 100 Mbit/s y 10 Gbit/s: para él todo cuesta 1. Por eso en redes modernas se sube la referencia, y debe hacerse igual en todos los routers.</p>
<details class="pensar"><summary>🤔 Piensa: R1 llega a una red por dos caminos: uno con dos enlaces Gigabit y otro con un solo enlace Fast Ethernet. Con la referencia por defecto, ¿cuál elige?</summary>
<p>Con referencia de 100 Mbit/s, cada enlace cuesta 1. El camino de dos Gigabit suma 2 y el de un Fast Ethernet suma 1: OSPF elige <b>el lento</b>. Con la referencia en 10 000, el camino Gigabit suma 20 y el Fast Ethernet 100, y elige bien.</p></details>

<h4>Configuración mínima y verificación</h4>
<pre>R1(config)# router ospf 1
R1(config-router)# router-id 1.1.1.1
R1(config-router)# network 10.0.12.0 0.0.0.3 area 0
R1(config-router)# network 192.168.1.0 0.0.0.255 area 0
R1(config-router)# passive-interface g0/0
R1# show ip ospf neighbor
R1# show ip ospf interface brief
R1# show ip route ospf</pre>
<p>El comando <code>network</code> no anuncia redes directamente: activa OSPF en las interfaces cuya IP cae en ese rango, y OSPF anuncia las redes de esas interfaces. <code>passive-interface</code> sigue anunciando la red pero deja de enviar Hello por esa interfaz, lo correcto hacia una LAN de usuarios.</p>

<h4>FHRP: que la puerta de enlace no sea un punto único de falla</h4>
<p>Los PC tienen una sola puerta de enlace escrita. Si ese router cae, se quedan aislados aunque haya otro router al lado. Los protocolos FHRP crean una <b>IP virtual</b> y una <b>MAC virtual</b> compartidas por dos o más routers: uno contesta (activo) y el otro espera (standby). Si el activo falla, el otro toma la IP virtual y los PC ni se enteran.</p>
<table class="t"><tr><th>Protocolo</th><th>Origen</th><th>Roles</th><th>Reparte carga</th></tr>
<tr><td>HSRP</td><td>Cisco</td><td>Active / Standby</td><td>Solo con varios grupos</td></tr>
<tr><td>VRRP</td><td>Estándar IETF</td><td>Master / Backup</td><td>Solo con varios grupos</td></tr>
<tr><td>GLBP</td><td>Cisco</td><td>AVG / AVF</td><td>Sí, en un solo grupo</td></tr></table>

<div class="lab-box">🧪 <b>Pruébalo en el laboratorio:</b> el <a href="#lab/cli">laboratorio de routers</a> tiene una misión de OSPF entre R1 y R2. Configúrala y mira <code>show ip ospf neighbor</code> hasta ver el estado FULL, y luego <code>show ip route</code> para encontrar las rutas marcadas con <b>O</b>.</div>

<div class="recuerda"><b>Para recordar</b><ul>
<li>Para ser vecinos deben coincidir área, subred, timers y autenticación; para llegar a Full, también el MTU.</li>
<li>En Ethernet se elige DR y BDR: mayor prioridad, luego mayor RID. Prioridad 0 = nunca DR.</li>
<li>Coste = referencia / ancho de banda. Sube la referencia en redes con Gigabit.</li>
<li>HSRP, VRRP y GLBP comparten una IP virtual como puerta de enlace.</li>
</ul></div>`,
};
