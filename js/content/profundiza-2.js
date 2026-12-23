// Lecturas a fondo de la fase 7 (parte 2: temas 44 a 48).
export const PROFUNDIZA_2 = {
  m44: `
<h3 class="prof">A fondo: los servicios que hacen que todo «simplemente funcione»</h3>
<p>Cuando conectas el teléfono al Wi-Fi de una cafetería, en menos de un segundo recibe una IP, sabe a quién preguntar por los nombres y sale a Internet con una dirección que no es la suya. Detrás hay tres servicios: DHCP, DNS y NAT. Si uno falla, el usuario solo ve «no hay Internet».</p>

<h4>DORA, mensaje por mensaje</h4>
<table class="t"><tr><th>Mensaje</th><th>De / a</th><th>Qué dice</th></tr>
<tr><td>Discover</td><td>Cliente → 255.255.255.255</td><td>«Soy nuevo, ¿hay algún servidor DHCP?» Sale desde 0.0.0.0, porque aún no tiene IP</td></tr>
<tr><td>Offer</td><td>Servidor → cliente</td><td>«Te ofrezco 192.168.10.20 con esta máscara, puerta de enlace y DNS, por 24 horas»</td></tr>
<tr><td>Request</td><td>Cliente → 255.255.255.255</td><td>«Acepto la oferta de este servidor». Va por difusión para que los otros servidores sepan que no los eligió</td></tr>
<tr><td>Ack</td><td>Servidor → cliente</td><td>«Confirmado, es tuya». Desde aquí el cliente usa la dirección</td></tr></table>
<p>A la mitad del tiempo de préstamo (<i>lease</i>), el cliente intenta renovar directamente con el servidor. Si nadie responde, al 87,5 % prueba con cualquier servidor. Si el préstamo vence, suelta la dirección.</p>
<details class="pensar"><summary>🤔 Piensa: los PC de la VLAN 20 reciben 169.254.x.x y los de la VLAN 10 funcionan bien. El servidor DHCP está en otra subred. ¿Qué falta?</summary>
<p>Casi seguro falta <code>ip helper-address</code> en la interfaz del router que da a la VLAN 20 (la subinterfaz G0/0.20 o la SVI Vlan20). El Discover es una difusión y los routers no reenvían difusiones; sin el helper, la petición nunca llega al servidor. 169.254.x.x es la dirección que se pone el PC cuando nadie le contesta (APIPA).</p></details>

<h4>DNS: la guía telefónica de Internet</h4>
<p>Cuando escribes <code>www.unah.edu.hn</code>, tu PC pregunta a su servidor DNS (el que le dio DHCP). Si ese servidor no lo sabe, pregunta en cadena: a un servidor raíz (que lo manda a los de <code>.hn</code>), luego a los de <code>edu.hn</code>, y luego a los de <code>unah.edu.hn</code>, que dan la respuesta final. La respuesta se guarda en caché el tiempo que indica su TTL.</p>
<table class="t"><tr><th>Registro</th><th>Qué guarda</th></tr>
<tr><td>A / AAAA</td><td>Nombre → dirección IPv4 / IPv6</td></tr>
<tr><td>CNAME</td><td>Un alias que apunta a otro nombre</td></tr>
<tr><td>MX</td><td>El servidor de correo del dominio</td></tr>
<tr><td>PTR</td><td>Búsqueda inversa: IP → nombre</td></tr>
<tr><td>NS</td><td>Los servidores DNS que mandan en el dominio</td></tr></table>
<p>DNS usa sobre todo UDP 53 (consultas cortas) y TCP 53 (respuestas grandes y transferencias de zona).</p>

<h4>NAT: muchas casas detrás de una sola dirección</h4>
<p>Las direcciones privadas (10.0.0.0/8, 172.16.0.0/12 y 192.168.0.0/16) no se enrutan en Internet: un ISP descarta cualquier paquete que vaya hacia ellas. NAT cambia la dirección de origen privada por una pública al salir y deshace el cambio al volver. Cisco usa cuatro nombres que confunden mucho; esta es la forma de recordarlos:</p>
<table class="t"><tr><th>Término</th><th>Significa</th><th>En el laboratorio</th></tr>
<tr><td>Inside local</td><td>La IP privada real del equipo de adentro</td><td>192.168.10.11 (PC1)</td></tr>
<tr><td>Inside global</td><td>Cómo se ve ese equipo desde Internet</td><td>203.0.113.2 (la IP pública de R1)</td></tr>
<tr><td>Outside global</td><td>La IP real del equipo de afuera</td><td>8.8.8.8</td></tr>
<tr><td>Outside local</td><td>Cómo se ve el equipo de afuera desde adentro (casi siempre igual al global)</td><td>8.8.8.8</td></tr></table>
<p><b>Local</b> es «visto desde adentro» y <b>global</b> es «visto desde afuera». <b>Inside</b> y <b>outside</b> dicen de qué lado está el equipo.</p>

<h4>Los tres tipos de NAT</h4>
<ul>
<li><b>Estático</b>: una IP privada siempre con la misma pública (uno a uno). Sirve para que un servidor interno sea alcanzable desde afuera. <code>ip nat inside source static 192.168.10.50 203.0.113.5</code></li>
<li><b>Dinámico</b>: un grupo (<i>pool</i>) de públicas que se prestan uno a uno. Si hay 5 públicas, solo 5 equipos salen a la vez.</li>
<li><b>PAT</b> o NAT con sobrecarga (<i>overload</i>): todos salen con la misma IP pública y el router los distingue por el número de puerto. Es lo que hace el router de tu casa. Una sola IP permite decenas de miles de conexiones a la vez.</li>
</ul>
<details class="pensar"><summary>🤔 Piensa: configuraste PAT, pero los PC no salen a Internet. En <code>show ip nat translations</code> no aparece nada. ¿Qué tres cosas revisas?</summary>
<p>1) Que las interfaces estén marcadas: <code>ip nat inside</code> hacia la LAN y <code>ip nat outside</code> hacia el ISP. 2) Que la ACL del NAT incluya las redes de los PC (un error típico es escribir la máscara normal en lugar de la comodín). 3) Que exista una ruta por defecto hacia el ISP: sin ella el paquete ni siquiera llega a la interfaz de salida.</p></details>

<div class="lab-box">🧪 <b>Pruébalo en el laboratorio:</b> en el <a href="#lab/switch">laboratorio de switches</a>, haz la misión 8. Antes de configurar NAT, intenta <code>ping 8.8.8.8</code> desde PC1: el simulador te dirá que el ISP descarta la respuesta porque va hacia una dirección privada. Después de configurar PAT, repite el ping y mira <code>show ip nat translations</code> en R1: verás cada traducción con su número de puerto.</div>

<div class="recuerda"><b>Para recordar</b><ul>
<li>DORA: Discover y Request van por difusión; el servidor escucha en UDP 67.</li>
<li>Servidor DHCP en otra subred: <code>ip helper-address</code>. Una 169.254.x.x significa que nadie respondió.</li>
<li>Local = visto desde adentro; global = visto desde afuera.</li>
<li>PAT = muchas IP privadas detrás de una pública, distinguidas por puerto.</li>
</ul></div>`,

  m45: `
<h3 class="prof">A fondo: escribir ACL que hacen lo que quieres</h3>
<p>Una ACL es como el guardia de la entrada de un edificio con una lista en la mano. Lee la lista de arriba abajo y aplica la <b>primera</b> línea que coincide. Si llega al final sin encontrar nada, no deja pasar (el <code>deny any</code> implícito). Casi todos los errores con ACL vienen de olvidar una de esas dos reglas.</p>

<h4>La máscara comodín, sin trucos</h4>
<p>La máscara comodín (<i>wildcard</i>) dice qué bits de la dirección hay que comparar (0) y cuáles dan igual (1). La forma rápida de sacarla es restar la máscara de subred a 255.255.255.255:</p>
<table class="t"><tr><th>Quiero</th><th>Máscara de subred</th><th>Comodín</th><th>Se escribe</th></tr>
<tr><td>Una red /24</td><td>255.255.255.0</td><td>0.0.0.255</td><td>192.168.20.0 0.0.0.255</td></tr>
<tr><td>Una red /26</td><td>255.255.255.192</td><td>0.0.0.63</td><td>10.1.1.64 0.0.0.63</td></tr>
<tr><td>Una red /30</td><td>255.255.255.252</td><td>0.0.0.3</td><td>10.0.12.0 0.0.0.3</td></tr>
<tr><td>Un solo equipo</td><td>255.255.255.255</td><td>0.0.0.0</td><td>host 10.0.0.5</td></tr>
<tr><td>Cualquiera</td><td>—</td><td>255.255.255.255</td><td>any</td></tr></table>
<details class="pensar"><summary>🤔 Piensa: ¿qué direcciones coinciden con <code>172.16.32.0 0.0.15.255</code>?</summary>
<p>El comodín 0.0.15.255 equivale a una máscara /20 (255.255.240.0). El tercer octeto puede variar en sus 4 bits bajos: de 32 a 47. Coinciden de <b>172.16.32.0 a 172.16.47.255</b>.</p></details>

<h4>El orden importa: un ejemplo que falla</h4>
<p>Queremos bloquear solo al equipo 192.168.20.50 y dejar pasar al resto de su red:</p>
<pre>access-list 10 permit 192.168.20.0 0.0.0.255
access-list 10 deny host 192.168.20.50
access-list 10 permit any</pre>
<details class="pensar"><summary>🤔 Piensa: ¿bloquea esta ACL a 192.168.20.50?</summary>
<p>No. El paquete de .50 coincide con la <b>primera</b> línea (está dentro de 192.168.20.0/24), así que pasa y el router nunca lee la segunda. La regla más específica tiene que ir <b>antes</b>: primero el <code>deny host</code> y después el <code>permit</code> de la red.</p></details>

<h4>Dónde y en qué sentido aplicarla</h4>
<p>Se aplica una ACL por interfaz, por sentido y por protocolo. <b>In</b> filtra lo que entra al router por esa interfaz; <b>out</b> filtra lo que sale por ella. La regla práctica:</p>
<ul>
<li>La <b>estándar</b> solo mira el origen, así que se pone <b>cerca del destino</b>. Si la pones cerca del origen, bloquearías a ese origen hacia todas partes.</li>
<li>La <b>extendida</b> mira origen, destino, protocolo y puerto, así que se pone <b>cerca del origen</b>: el tráfico no deseado se descarta antes de gastar enlaces.</li>
</ul>
<details class="pensar"><summary>🤔 Piensa: con una ACL estándar quieres impedir que la VLAN 20 llegue a la VLAN 10, pero que la VLAN 20 siga saliendo a Internet. ¿En qué interfaz y sentido la pones?</summary>
<p>En la interfaz que da a la VLAN 10 (la subinterfaz G0/0.10), en sentido <b>out</b>. Así solo filtra lo que va hacia la VLAN 10. Si la pusieras en G0/0.20 en sentido in, también bloquearías el tráfico de la VLAN 20 hacia Internet. Es justo la misión 9 del laboratorio.</p></details>

<h4>Puertos que conviene saberse</h4>
<table class="t"><tr><th>Servicio</th><th>Protocolo y puerto</th></tr>
<tr><td>FTP (datos / control)</td><td>TCP 20 / 21</td></tr><tr><td>SSH, SCP y SFTP</td><td>TCP 22</td></tr><tr><td>Telnet</td><td>TCP 23</td></tr>
<tr><td>SMTP</td><td>TCP 25</td></tr><tr><td>DNS</td><td>UDP y TCP 53</td></tr><tr><td>DHCP (servidor / cliente)</td><td>UDP 67 / 68</td></tr>
<tr><td>TFTP</td><td>UDP 69</td></tr><tr><td>HTTP / HTTPS</td><td>TCP 80 / 443</td></tr><tr><td>SNMP / traps</td><td>UDP 161 / 162</td></tr><tr><td>Syslog</td><td>UDP 514</td></tr></table>

<h4>Acceso seguro a los equipos</h4>
<p>Telnet envía todo en texto plano, incluida la contraseña: cualquiera que capture el tráfico la ve. SSH cifra la sesión. Para activarlo en un equipo Cisco hacen falta un nombre de equipo, un dominio, un par de claves RSA, un usuario local y decir a las líneas VTY que solo acepten SSH:</p>
<pre>R1(config)# hostname R1
R1(config)# ip domain-name netlab.local
R1(config)# crypto key generate rsa modulus 2048
R1(config)# username admin secret Clave-Fuerte-2027
R1(config)# ip ssh version 2
R1(config)# line vty 0 4
R1(config-line)# login local
R1(config-line)# transport input ssh</pre>
<p>Para limitar <b>desde dónde</b> se puede entrar por SSH, se aplica una ACL estándar a las líneas VTY con <code>access-class 5 in</code> (no con <code>ip access-group</code>, que es para interfaces).</p>
<p><b>AAA</b> organiza la seguridad en tres preguntas: <b>autenticación</b> (¿quién eres?), <b>autorización</b> (¿qué puedes hacer?) y <b>contabilidad</b> (<i>accounting</i>, ¿qué hiciste?). Con muchos equipos, los usuarios se guardan en un servidor central: <b>RADIUS</b> (estándar, UDP 1812/1813, cifra solo la contraseña) o <b>TACACS+</b> (de Cisco, TCP 49, cifra todo el paquete y separa las tres A, ideal para administrar equipos).</p>

<div class="lab-box">🧪 <b>Pruébalo en el laboratorio:</b> en el <a href="#lab/switch">laboratorio de switches</a>, haz la misión 9. Prueba primero poner la ACL en el lugar equivocado (en G0/0.20 sentido in) y comprueba que PC2 pierde también Internet. Luego quítala con <code>no ip access-group 10 in</code>, ponla bien y mira los contadores con <code>show access-lists</code>.</div>

<div class="recuerda"><b>Para recordar</b><ul>
<li>Se lee de arriba abajo, gana la primera coincidencia y al final hay un deny implícito.</li>
<li>Comodín = 255.255.255.255 menos la máscara de subred.</li>
<li>Estándar cerca del destino; extendida cerca del origen.</li>
<li>SSH en VTY: <code>transport input ssh</code>; filtrar VTY: <code>access-class</code>.</li>
</ul></div>`,

  m46: `
<h3 class="prof">A fondo: defender la red desde adentro</h3>
<p>Los firewalls protegen el borde, pero muchos ataques empiezan con alguien que conecta un portátil en una toma libre de una sala de reuniones. Por eso los switches de acceso tienen sus propias defensas. Conviene conocer cada ataque junto con su defensa.</p>
<table class="t"><tr><th>Ataque</th><th>Cómo funciona</th><th>Defensa</th></tr>
<tr><td>Desbordar la tabla MAC</td><td>El atacante envía miles de tramas con MAC falsas; la tabla se llena y el switch empieza a inundar todo, como un hub</td><td>Port security</td></tr>
<tr><td>Servidor DHCP falso</td><td>Un equipo responde a los Discover y se da a sí mismo como puerta de enlace: todo el tráfico pasa por él</td><td>DHCP snooping</td></tr>
<tr><td>Envenenar ARP</td><td>El atacante dice «la MAC del router soy yo» y se pone en medio</td><td>Dynamic ARP Inspection (DAI)</td></tr>
<tr><td>Saltar de VLAN</td><td>Negocia un troncal con DTP o usa doble etiqueta con la VLAN nativa</td><td>Apagar DTP, nativa sin uso, puertos en acceso</td></tr>
<tr><td>Robar la raíz de STP</td><td>Conecta un switch con prioridad 0 para volverse raíz y ver el tráfico</td><td>BPDU Guard y Root Guard</td></tr></table>

<h4>Port security, en detalle</h4>
<p>Port security limita cuántas MAC puede aprender un puerto de acceso y decide qué hacer si llega una más.</p>
<table class="t"><tr><th>Modo de violación</th><th>¿Descarta?</th><th>¿Avisa (syslog) y cuenta?</th><th>¿Apaga el puerto?</th></tr>
<tr><td>protect</td><td>Sí</td><td>No</td><td>No</td></tr>
<tr><td>restrict</td><td>Sí</td><td>Sí</td><td>No</td></tr>
<tr><td>shutdown (por defecto)</td><td>Sí</td><td>Sí</td><td>Sí: queda err-disabled</td></tr></table>
<p>Con <code>mac-address sticky</code>, el switch aprende la primera MAC y la escribe en la configuración en ejecución, como si la hubieras puesto a mano. Si guardas la configuración, esa MAC sobrevive a un reinicio.</p>
<details class="pensar"><summary>🤔 Piensa: escribes <code>switchport port-security</code> y el switch responde «Command rejected: is a dynamic port». ¿Por qué?</summary>
<p>Port security solo funciona en puertos fijados como acceso (o troncal). El puerto está en el modo por defecto <code>dynamic auto</code>. Primero hay que poner <code>switchport mode access</code>.</p></details>
<details class="pensar"><summary>🤔 Piensa: un profesor conecta un switch pequeño con 3 equipos en una toma con port security (máximo 1, shutdown). ¿Qué pasa?</summary>
<p>El switch aprende la primera MAC que llegue. Cuando aparece la segunda, se produce la violación y el puerto pasa a <b>err-disabled</b>: los tres equipos se quedan sin red. Si esa toma necesita varios equipos, se sube el máximo con <code>switchport port-security maximum 4</code>.</p></details>

<h4>DHCP snooping y DAI: confiar solo en los puertos correctos</h4>
<p>DHCP snooping divide los puertos en <b>confiables</b> (<i>trusted</i>: hacia el servidor DHCP y los troncales) y <b>no confiables</b> (todos los demás). En un puerto no confiable, el switch descarta cualquier Offer o Ack: un PC nunca debería responder como servidor. Además, anota en una tabla qué IP recibió cada MAC en cada puerto.</p>
<p>DAI usa esa misma tabla para revisar los mensajes ARP: si un equipo dice tener una IP que no le dio el DHCP, el switch descarta el ARP. Por eso DAI depende de DHCP snooping.</p>
<pre>SW1(config)# ip dhcp snooping
SW1(config)# ip dhcp snooping vlan 10,20
SW1(config)# interface gi0/1
SW1(config-if)# ip dhcp snooping trust
SW1(config)# ip arp inspection vlan 10,20</pre>

<h4>VPN: el túnel que cruza Internet</h4>
<p>Una VPN IPsec garantiza tres cosas: <b>confidencialidad</b> (nadie puede leer los datos, gracias al cifrado, por ejemplo AES), <b>integridad</b> (nadie los modificó, gracias a un hash como SHA) y <b>autenticación</b> (el otro extremo es quien dice ser, con clave compartida o certificados). Para acordar las claves sin enviarlas, los extremos usan <b>Diffie-Hellman</b>.</p>
<details class="pensar"><summary>🤔 Piensa: una sucursal necesita enviar tráfico OSPF por una VPN, pero IPsec solo no transporta multicast. ¿Qué se hace?</summary>
<p>Se usa <b>GRE sobre IPsec</b>: GRE crea un túnel que sí lleva multicast y protocolos de enrutamiento, e IPsec cifra ese túnel. GRE solo no cifra nada.</p></details>

<div class="lab-box">🧪 <b>Pruébalo en el laboratorio:</b> en el <a href="#lab/switch">laboratorio de switches</a>, haz la misión 10. Después de configurar port security, pulsa «Conectar un portátil extraño en Fa0/1» y mira <code>show port-security interface fa0/1</code> y <code>show interfaces status</code>. Prueba también con <code>violation restrict</code> para ver la diferencia: el puerto sigue arriba, pero el contador de violaciones sube.</div>

<div class="recuerda"><b>Para recordar</b><ul>
<li>Port security solo en puertos de acceso. shutdown apaga; restrict avisa; protect calla.</li>
<li>Un puerto err-disabled se recupera con <code>shutdown</code> y <code>no shutdown</code>.</li>
<li>DHCP snooping marca como confiables los puertos hacia el servidor; DAI depende de él.</li>
<li>IPsec: ESP cifra; GRE sobre IPsec cuando hace falta enrutamiento dinámico.</li>
</ul></div>`,

  m47: `
<h3 class="prof">A fondo: Wi-Fi empresarial y servidores sin cables</h3>

<h4>Del AP de casa al Wi-Fi de una universidad</h4>
<p>En casa, un solo aparato hace de router, switch y punto de acceso. En una empresa o universidad hay cientos de puntos de acceso, y configurarlos uno por uno sería imposible. Por eso existen dos formas de trabajar:</p>
<table class="t"><tr><th>Arquitectura</th><th>Cómo funciona</th><th>Dónde se ve</th></tr>
<tr><td>AP autónomo</td><td>Cada AP se configura por separado</td><td>Casas, oficinas pequeñas</td></tr>
<tr><td>AP ligero + WLC</td><td>Los AP no deciden nada: un controlador (WLC) los configura, elige canales y potencias y gestiona a los usuarios. Hablan por un túnel <b>CAPWAP</b> (UDP 5246 para control, 5247 para datos)</td><td>Campus, hospitales, aeropuertos</td></tr>
<tr><td>Gestionado en la nube</td><td>Como el anterior, pero el controlador es un servicio en Internet</td><td>Cadenas de tiendas, sucursales</td></tr></table>
<p>Modos de un AP ligero que conviene reconocer: <b>local</b> (el normal: da servicio), <b>FlexConnect</b> (en una sucursal, sigue funcionando aunque se caiga el enlace al controlador), <b>monitor</b> (solo escucha para detectar intrusos) y <b>sniffer</b> (captura tráfico para análisis).</p>
<details class="pensar"><summary>🤔 Piensa: un AP ligero se conecta a un switch. ¿Ese puerto va en acceso o troncal?</summary>
<p>Normalmente en <b>acceso</b>, en la VLAN de gestión de los AP: el tráfico de los usuarios viaja dentro del túnel CAPWAP hasta el controlador. En cambio, un AP autónomo (o uno en FlexConnect que saca el tráfico localmente) suele ir en un puerto <b>troncal</b>, porque cada red Wi-Fi (SSID) sale en una VLAN distinta.</p></details>

<h4>Elegir canales sin pelearse con el vecino</h4>
<p>En 2,4 GHz los canales miden 20 MHz pero están separados solo 5 MHz, así que se pisan. En América solo 1, 6 y 11 no se solapan. Dos AP vecinos en el canal 3 y el 6 se interfieren más que dos AP en el mismo canal 6 (que al menos se turnan). La regla de oro es repartir 1, 6 y 11 como en un tablero, sin repetir el canal de un vecino.</p>
<p>En 5 GHz hay más de 20 canales sin solaparse, y en 6 GHz (Wi-Fi 6E y Wi-Fi 7) todavía más. Algunos canales de 5 GHz (los <b>DFS</b>) comparten espectro con radares meteorológicos: si el AP detecta un radar, tiene que cambiarse de canal.</p>

<h4>Seguridad inalámbrica: de dónde venimos</h4>
<table class="t"><tr><th>Estándar</th><th>Estado</th><th>Notas</th></tr>
<tr><td>WEP</td><td>Roto</td><td>Se descifra en minutos. No se usa</td></tr>
<tr><td>WPA (TKIP)</td><td>Obsoleto</td><td>Un parche temporal sobre WEP</td></tr>
<tr><td>WPA2 (AES-CCMP)</td><td>Aceptable</td><td>Personal: clave compartida (PSK). Enterprise: 802.1X con usuario y contraseña de cada persona</td></tr>
<tr><td>WPA3</td><td>Recomendado</td><td>Personal usa SAE, que protege contra adivinar la clave aunque se capture el intercambio. Enterprise permite 192 bits</td></tr></table>
<p>En <b>802.1X</b> hay tres papeles: el <b>suplicante</b> (el teléfono o la laptop), el <b>autenticador</b> (el AP o el WLC, que no decide nada) y el <b>servidor de autenticación</b> (un RADIUS que revisa el usuario). Así cada persona entra con sus propias credenciales y se le puede quitar el acceso sin cambiar la clave de todos.</p>
<details class="pensar"><summary>🤔 Piensa: en una empresa con 300 empleados, ¿por qué no basta con WPA2-Personal y una buena clave?</summary>
<p>Porque todos comparten la misma clave. Si alguien se va de la empresa, sigue sabiéndola y habría que cambiarla en 300 equipos. Con 802.1X (Enterprise), basta con desactivar su usuario en el servidor RADIUS. Además queda registrado quién se conectó y cuándo.</p></details>

<h4>Virtualización y redes: el switch que no se ve</h4>
<p>Dentro de un servidor con hipervisor tipo 1 hay un <b>switch virtual</b>: cada máquina virtual tiene una tarjeta de red virtual conectada a él, con su propia MAC y su VLAN. Ese switch virtual sale al mundo real por las tarjetas físicas del servidor, que se conectan al switch del centro de datos con un <b>troncal</b> (porque las VM pueden estar en muchas VLAN distintas) y, a menudo, con un EtherChannel para tener redundancia.</p>
<p>Cuando una VM se mueve en vivo de un servidor a otro (<i>vMotion</i> en VMware), su MAC aparece de golpe en otro puerto del switch físico: el switch actualiza su tabla MAC y el tráfico sigue sin cortes.</p>

<h4>Configurar la red de un cliente</h4>
<p>El temario pide saber verificar la IP en los sistemas más comunes:</p>
<table class="t"><tr><th>Sistema</th><th>Comando o lugar</th></tr>
<tr><td>Windows</td><td><code>ipconfig /all</code> (IP, máscara, puerta de enlace, DNS y MAC)</td></tr>
<tr><td>macOS</td><td><code>ifconfig</code> o Ajustes del Sistema, Red</td></tr>
<tr><td>Linux</td><td><code>ip addr</code> y <code>ip route</code></td></tr></table>

<div class="recuerda"><b>Para recordar</b><ul>
<li>AP ligero + WLC hablan por CAPWAP (UDP 5246 y 5247); FlexConnect sigue funcionando sin el controlador.</li>
<li>En 2,4 GHz solo 1, 6 y 11 no se solapan.</li>
<li>WPA3 Personal usa SAE. Enterprise usa 802.1X: suplicante, autenticador y RADIUS.</li>
<li>Un hipervisor sale al switch físico por un troncal.</li>
</ul></div>`,

  m48: `
<h3 class="prof">A fondo: la IA como compañera de trabajo (con supervisión)</h3>
<p>El temario nuevo no pide programar inteligencias artificiales, sino saber usarlas bien y con cuidado en el trabajo de redes. Una IA puede leer en segundos una configuración de 2000 líneas, comparar dos versiones o explicar un error de syslog. Pero también puede inventar comandos que no existen con total seguridad. La regla de oro: <b>la IA propone y una persona revisa y aprueba</b>.</p>

<h4>Un mal prompt y uno bueno</h4>
<p>Compara estas dos formas de pedir lo mismo:</p>
<div class="callout"><p><b>Mal:</b> «arregla mi OSPF»</p></div>
<div class="callout"><p><b>Bien:</b> «Actúa como ingeniero de redes con experiencia en Cisco IOS (<i>persona</i>). Te paso la salida de <code>show ip ospf neighbor</code> y <code>show running-config | section ospf</code> de dos routers que no llegan a FULL (<i>contexto</i>). Indica la causa más probable y los comandos para comprobarla; no propongas cambios sin explicar el riesgo y no inventes comandos (<i>instrucciones y límites</i>). Responde con una tabla: causa, evidencia, comando para verificar (<i>formato</i>). Quité las contraseñas y las IP públicas (<i>clasificación de datos</i>).»</p></div>
<details class="pensar"><summary>🤔 Piensa: ¿qué datos nunca deberías pegar en un chatbot público?</summary>
<p>Contraseñas y claves (incluidas las líneas <code>enable secret</code>, <code>username … secret</code> y las claves precompartidas de VPN), cadenas de comunidad SNMP, direcciones IP públicas de la empresa, nombres de clientes y cualquier dato que la política de la empresa marque como confidencial. Se reemplazan por marcadores como <code>CLAVE_1</code> o <code>203.0.113.X</code> antes de pegar.</p></details>

<h4>De la IA que habla a la IA que actúa</h4>
<table class="t"><tr><th>Tipo</th><th>Qué hace</th><th>Riesgo</th></tr>
<tr><td>Asistente (chatbot)</td><td>Responde, explica, redacta</td><td>Bajo: la persona copia lo que decide</td></tr>
<tr><td>Copiloto</td><td>Sugiere comandos o configuraciones dentro de una herramienta</td><td>Medio: la persona aprueba cada sugerencia</td></tr>
<tr><td>Agente</td><td>Recibe un objetivo, planea y ejecuta acciones con herramientas (API, comandos show, tickets)</td><td>Alto: necesita permisos mínimos, registro de todo y aprobación humana antes de cambiar algo en producción</td></tr></table>
<details class="pensar"><summary>🤔 Piensa: un agente de IA tiene que revisar cada noche si algún puerto quedó en err-disabled. ¿Qué permisos le das?</summary>
<p>Solo de <b>lectura</b>: que pueda ejecutar comandos <code>show</code> (o leer por API) y abrir un ticket. No necesita configurar nada para esa tarea. Si más adelante debe recuperar puertos, ese cambio debería pasar por una aprobación humana y quedar registrado.</p></details>

<h4>Automatización clásica: controladores y API</h4>
<p>En una red tradicional, cada equipo tiene su propio «cerebro» (plano de control) y se configura entrando por SSH, uno por uno. En una red definida por software (<b>SDN</b>), un <b>controlador</b> centraliza las decisiones y habla con los equipos por <b>API hacia el sur</b> (<i>southbound</i>: NETCONF, RESTCONF, OpenFlow). Las aplicaciones y scripts hablan con el controlador por <b>API hacia el norte</b> (<i>northbound</i>, casi siempre REST).</p>
<table class="t"><tr><th>Concepto</th><th>Qué es</th></tr>
<tr><td>Plano de datos</td><td>Reenvía los paquetes (lo hace cada equipo, rapidísimo)</td></tr>
<tr><td>Plano de control</td><td>Decide por dónde van (OSPF, STP, tablas)</td></tr>
<tr><td>Plano de gestión</td><td>Cómo administramos el equipo (SSH, SNMP, API)</td></tr>
<tr><td>REST</td><td>API sobre HTTP con verbos: GET (leer), POST (crear), PUT/PATCH (cambiar), DELETE (borrar)</td></tr>
<tr><td>JSON</td><td>El formato de datos más usado en esas API: pares «clave: valor» entre llaves</td></tr></table>
<p>Herramientas como <b>Ansible</b> (sin agente, usa SSH, archivos YAML), <b>Terraform</b> o <b>Puppet</b> y <b>Chef</b> (con agente) permiten describir cómo debe quedar la red y aplicarlo a cien equipos a la vez, igual en todos.</p>
<details class="pensar"><summary>🤔 Piensa: este JSON viene de una API. ¿Cuál es la IP de la interfaz? <code>{"interface": {"name": "Gi0/1", "ipv4": {"address": "10.0.12.1", "mask": 30}, "enabled": true}}</code></summary>
<p><code>10.0.12.1/30</code>. Se lee por niveles: dentro de <code>interface</code> está <code>ipv4</code>, y dentro de ella <code>address</code> y <code>mask</code>. <code>true</code> y <code>false</code> son valores lógicos, sin comillas.</p></details>

<h4>Monitoreo: SNMP, syslog y NTP trabajan juntos</h4>
<p><b>SNMP</b> deja que un sistema de monitoreo pregunte a los equipos por su estado (GET) y que los equipos avisen solos cuando pasa algo (<b>trap</b> o <b>inform</b>, que pide confirmación). Usa la versión 3 siempre que puedas: v1 y v2c mandan la «comunidad» (una especie de contraseña) en texto plano.</p>
<p><b>Syslog</b> envía mensajes de eventos con un nivel de gravedad del 0 al 7. Un truco para recordarlos en orden es la frase «<b>E</b>very <b>A</b>wesome <b>C</b>isco <b>E</b>ngineer <b>W</b>ill <b>N</b>eed <b>I</b>ce-cream <b>D</b>aily»:</p>
<table class="t"><tr><th>Nivel</th><th>Nombre</th><th>Ejemplo</th></tr>
<tr><td>0</td><td>Emergency</td><td>El equipo no sirve</td></tr><tr><td>1</td><td>Alert</td><td>Acción inmediata</td></tr>
<tr><td>2</td><td>Critical</td><td>Falla de hardware</td></tr><tr><td>3</td><td>Error</td><td>Error en una interfaz</td></tr>
<tr><td>4</td><td>Warning</td><td>Violación de port security, err-disabled</td></tr><tr><td>5</td><td>Notification</td><td>Interfaz que cambia a up o down</td></tr>
<tr><td>6</td><td>Informational</td><td>Una ACL que registra coincidencias</td></tr><tr><td>7</td><td>Debugging</td><td>Mensajes de <code>debug</code></td></tr></table>
<p>Si configuras <code>logging trap 4</code>, se envían los niveles del 0 al 4 (el número indicado y todos los más graves). Para que los mensajes de distintos equipos se puedan ordenar, todos deben tener la misma hora: eso lo hace <b>NTP</b> (UDP 123). Sin NTP, reconstruir qué pasó primero durante una falla es casi imposible.</p>

<div class="lab-box">🧪 <b>Pruébalo en el laboratorio:</b> en el <a href="#lab/switch">laboratorio de switches</a>, los mensajes que empiezan por <code>%</code> (por ejemplo <code>%LINK-3-UPDOWN</code> o <code>%PM-4-ERR_DISABLE</code>) son mensajes de syslog: el número del medio es el nivel de gravedad. Provoca una violación de port security y fíjate en qué nivel tiene cada mensaje. También puedes pedirle al <a href="#tutor">tutor</a> que te explique uno.</div>

<div class="recuerda"><b>Para recordar</b><ul>
<li>Buen prompt: persona, contexto, instrucciones con límites, formato y datos limpios.</li>
<li>Un agente de IA necesita permisos mínimos, registro y aprobación humana para cambios.</li>
<li>SDN: controlador central; API hacia el sur (NETCONF, RESTCONF) y hacia el norte (REST).</li>
<li>Syslog 0 a 7, de más grave a menos; <code>logging trap 4</code> envía 0 a 4. NTP en UDP 123.</li>
</ul></div>`,
};
