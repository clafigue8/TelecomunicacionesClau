// Fase 7 · Redes empresariales (temario CCNA 200-301 v2.0, vigente desde el 3 de febrero de 2027), parte 1:
// interfaces y diagnóstico, switching, Rapid PVST+, IPv6, tabla de rutas y OSPF con FHRP.
// Los términos en inglés acompañan a los españoles porque el examen solo se ofrece en inglés.
export const MODULOS_5 = [
  {
    id: "m38", fase: 7, icono: "🧰", titulo: "Interfaces, cables y diagnóstico de red",
    resumen: "Cobre y fibra, dúplex y velocidad, CDP y LLDP, comandos show, ping extendido, traceroute y captura de paquetes.",
    lab: "cli",
    teoria: `
<p>Casi todos los problemas de red empiezan abajo: un cable malo, un dúplex que no coincide o un puerto apagado. Antes de mirar rutas o protocolos, comprueba la <b>capa física</b> (<i>physical layer</i>) y la de <b>enlace</b>.</p>
<p><b>Cobre y fibra.</b> El par trenzado (UTP, Cat 5e/6/6A) llega a 100 m por tramo. La fibra <b>multimodo</b> (<i>multimode</i>, núcleo de 50 o 62,5 µm) sirve dentro de un edificio o campus (cientos de metros); la <b>monomodo</b> (<i>single-mode</i>, 9 µm) cubre kilómetros. Los módulos ópticos (SFP, SFP+) tienen que coincidir en tipo de fibra y longitud de onda en ambos extremos.</p>
<p><b>Cableado (pinout).</b> Un cable <b>directo</b> (<i>straight-through</i>) une equipos distintos (PC y switch); uno <b>cruzado</b> (<i>crossover</i>) une equipos iguales (switch y switch). Hoy casi todos los puertos tienen <b>Auto-MDIX</b> y corrigen el cruce solos, pero el examen aún lo pregunta.</p>
<p><b>Dúplex y velocidad.</b> Los dos extremos deben negociar lo mismo. Si uno queda en <i>full</i> y el otro en <i>half</i> (<b>duplex mismatch</b>), el enlace funciona pero lento, con <b>colisiones tardías</b> (<i>late collisions</i>) en el lado half y errores <b>CRC</b> en el lado full.</p>
<table class="t"><tr><th>Estado en show interfaces</th><th>Qué significa</th></tr>
<tr><td>up / up</td><td>todo bien en capas 1 y 2</td></tr>
<tr><td>administratively down / down</td><td>falta <code>no shutdown</code></td></tr>
<tr><td>down / down</td><td>problema físico: cable, módulo o el otro extremo apagado</td></tr>
<tr><td>up / down</td><td>la capa 1 está bien, falla la capa 2 (encapsulado, keepalives)</td></tr>
<tr><td>err-disabled</td><td>el switch apagó el puerto por una protección (BPDU guard, port security)</td></tr></table>
<p><b>Contadores útiles.</b> <i>Runts</i> son tramas de menos de 64 bytes; <i>giants</i>, de más del máximo; <i>input errors</i> y <i>CRC</i> apuntan a cable o interferencia; muchas <i>output drops</i> indican congestión.</p>
<p><b>CDP y LLDP.</b> Sirven para documentar quién está conectado a cada puerto. <b>CDP</b> (<i>Cisco Discovery Protocol</i>) es propietario; <b>LLDP</b> (IEEE 802.1AB) es el estándar abierto. <code>show cdp neighbors detail</code> o <code>show lldp neighbors</code> muestran el nombre del vecino, su puerto, su modelo y su IP de gestión. Conviene apagarlos en puertos hacia Internet, porque revelan información.</p>
<p><b>Herramientas de prueba.</b></p>
<ul><li><b>ping</b>: prueba si hay ida y vuelta (ICMP echo). En IOS, <code>!</code> es respuesta y <code>.</code> es tiempo agotado.</li>
<li><b>ping extendido</b> (<i>extended ping</i>): escribe <code>ping</code> sin destino y elige la IP de origen, el tamaño, la cantidad y el bit DF. Sirve para probar la ruta de vuelta desde otra interfaz.</li>
<li><b>traceroute</b>: muestra cada salto; donde empiezan los asteriscos suele estar el problema (o un equipo que no responde ICMP).</li>
<li><b>captura de paquetes</b> (<i>packet capture</i>): con Wireshark en el PC, o en el switch con <b>SPAN</b> (copia el tráfico de un puerto a otro donde está el analizador) o con la captura integrada de IOS XE.</li>
<li><b>logs</b>: <code>show logging</code> muestra los mensajes del equipo, como un enlace que cae y sube.</li></ul>`,
    formulas: [["Longitud máxima de un tramo de cobre", "100 m (90 m fijos + 10 m de latiguillos)"], ["Trama Ethernet válida", "64 B ≤ trama ≤ 1518 B (1522 B con etiqueta 802.1Q)"], ["Síntoma de duplex mismatch", "lado half: late collisions · lado full: CRC e input errors"]],
    ejemplo: `<p><b>Un usuario dice que la red está lenta.</b> En el switch:</p>
<pre>SW1# show interfaces g0/5
GigabitEthernet0/5 is up, line protocol is up
  Half-duplex, 100Mb/s
  ...  0 CRC, 214 late collision</pre>
<p>El puerto quedó en half-duplex y acumula colisiones tardías: el otro extremo está fijo en full. Se corrige dejando ambos lados en autonegociación (o fijando lo mismo en los dos):</p>
<pre>SW1(config)# interface g0/5
SW1(config-if)# speed auto
SW1(config-if)# duplex auto</pre>`,
    error: "Fijar velocidad y dúplex a mano en un solo extremo: el otro pierde la autonegociación, cae a half-duplex y aparece un duplex mismatch que no corta el enlace pero lo vuelve muy lento.",
    quiz: [
      { q: "Sin Auto-MDIX, ¿qué cable une un PC con un switch?", o: ["Directo (straight-through)", "Cruzado (crossover)", "Consola (rollover)", "Coaxial"], a: 0, d: 1, e: "Equipos distintos usan cable directo; equipos iguales (switch-switch) usan cruzado." },
      { q: "¿Qué fibra se elige para un enlace de 10 km?", o: ["Monomodo", "Multimodo OM3", "UTP Cat 6A", "Multimodo OM1"], a: 0, d: 1, e: "La monomodo (9 µm) tiene muy poca dispersión y cubre decenas de kilómetros; la multimodo se queda en cientos de metros." },
      { q: "Un puerto muestra muchas «late collisions». La causa más probable es…", o: ["Un duplex mismatch", "Una VLAN equivocada", "Falta una ruta", "El DNS no responde"], a: 0, d: 2, e: "Las colisiones tardías aparecen en el lado half-duplex cuando el otro extremo transmite en full." },
      { q: "«GigabitEthernet0/1 is down, line protocol is down» (sin administratively) indica…", o: ["Un problema físico: cable, módulo o el otro extremo apagado", "Que falta no shutdown", "Un error de OSPF", "Que el puerto está en la VLAN equivocada"], a: 0, d: 2, e: "Si fuera falta de no shutdown diría administratively down." },
      { q: "¿Qué protocolo de descubrimiento de vecinos es estándar abierto?", o: ["LLDP (IEEE 802.1AB)", "CDP", "VTP", "DTP"], a: 0, d: 2, e: "CDP es propietario de Cisco; LLDP funciona entre fabricantes." },
      { q: "Una trama de 40 bytes recibida en un puerto Ethernet se cuenta como…", o: ["Runt", "Giant", "CRC", "Output drop"], a: 0, d: 2, e: "Toda trama menor de 64 bytes es un runt, casi siempre fruto de colisiones." },
      { q: "¿Para qué sirve el ping extendido?", o: ["Para elegir la IP de origen, el tamaño y la cantidad de paquetes", "Para medir el ancho de banda", "Para ver la tabla ARP", "Para reiniciar la interfaz"], a: 0, d: 3, e: "Elegir el origen permite comprobar que el otro lado tiene ruta de vuelta hacia esa red." },
      { q: "Un traceroute responde bien hasta el salto 3 y luego solo muestra asteriscos. ¿Qué concluyes primero?", o: ["Que el problema o el filtrado empieza después del salto 3", "Que el PC no tiene IP", "Que el salto 1 está caído", "Que el DNS falla"], a: 0, d: 3, e: "Los asteriscos indican que no llegan respuestas desde ese punto: un enlace caído, una ruta que falta o un equipo que no responde ICMP." },
      { q: "Quieres capturar con Wireshark el tráfico del puerto de un servidor en un switch. ¿Qué configuras?", o: ["Una sesión SPAN que copie ese puerto al puerto del analizador", "Port security", "Una VLAN nativa", "Un EtherChannel"], a: 0, d: 4, e: "SPAN (port mirroring) duplica el tráfico de origen hacia el puerto donde está el equipo que captura." },
    ],
  },
  {
    id: "m39", fase: 7, icono: "🔀", titulo: "VLAN, troncales, EtherChannel y puertos de borde",
    resumen: "VLAN y 802.1Q, VLAN nativa, SVI y puertos de capa 3, LACP, PoE, VLAN de voz y cómo conectar AP, teléfonos e IoT.",
    lab: "cli",
    teoria: `
<p>Una <b>VLAN</b> divide un switch en varias redes lógicas: cada VLAN es un <b>dominio de difusión</b> (<i>broadcast domain</i>) y una subred IP distinta. Para pasar de una VLAN a otra hace falta enrutar.</p>
<p><b>Puertos de acceso y troncales.</b> Un puerto de <b>acceso</b> (<i>access</i>) pertenece a una sola VLAN y no etiqueta. Un puerto <b>troncal</b> (<i>trunk</i>) lleva varias VLAN y marca cada trama con una <b>etiqueta 802.1Q</b> de 4 bytes, cuyo VLAN ID tiene 12 bits (1–4094 útiles).</p>
<pre>SW1(config)# vlan 10
SW1(config-vlan)# name VENTAS
SW1(config)# interface g0/2
SW1(config-if)# switchport mode access
SW1(config-if)# switchport access vlan 10
SW1(config)# interface g0/24
SW1(config-if)# switchport mode trunk
SW1(config-if)# switchport trunk allowed vlan 10,20,99
SW1(config-if)# switchport trunk native vlan 99</pre>
<p><b>VLAN nativa.</b> Es la VLAN cuyas tramas viajan <b>sin etiqueta</b> por el troncal (por defecto la 1). Debe coincidir en ambos extremos; si no, CDP avisa del <i>native VLAN mismatch</i> y el tráfico se mezcla entre VLAN. Por seguridad se usa una VLAN nativa sin usuarios.</p>
<p><b>Interfaces de capa 3 en un switch.</b> Una <b>SVI</b> (<i>switched virtual interface</i>, <code>interface vlan 10</code>) da una IP a la VLAN: sirve para gestionar el switch o como puerta de enlace en un switch multicapa (con <code>ip routing</code>). Un <b>puerto enrutado</b> se crea con <code>no switchport</code> y se comporta como la interfaz de un router.</p>
<p><b>EtherChannel con LACP.</b> Junta varios enlaces físicos (hasta 8 activos) en uno lógico, el <i>port-channel</i>: suma capacidad y STP lo ve como un solo enlace. <b>LACP</b> (IEEE 802.3ad) negocia con los modos <code>active</code> (inicia) y <code>passive</code> (responde): active-active y active-passive forman el canal; passive-passive no. Todos los puertos deben tener la misma velocidad, dúplex y configuración de VLAN.</p>
<pre>SW1(config)# interface range g0/1 - 2
SW1(config-if-range)# channel-group 1 mode active</pre>
<p><b>Puertos de borde</b> (<i>edge ports</i>): cómo conectar cada equipo.</p>
<table class="t"><tr><th>Equipo</th><th>Configuración típica del puerto</th></tr>
<tr><td>PC, impresora, IoT</td><td>acceso en su VLAN, PortFast, BPDU guard</td></tr>
<tr><td>Teléfono IP con PC detrás</td><td>acceso + <code>switchport voice vlan 20</code>: la voz va etiquetada y los datos del PC sin etiqueta; PoE</td></tr>
<tr><td>AP gestionado por controlador</td><td>acceso en la VLAN de gestión de los AP (el tráfico de clientes va en un túnel CAPWAP); PoE</td></tr>
<tr><td>AP autónomo con varias SSID</td><td>troncal: cada SSID sale en su VLAN; PoE</td></tr>
<tr><td>Servidor con máquinas virtuales</td><td>troncal hacia el switch virtual, a menudo en EtherChannel</td></tr></table>
<p><b>PoE</b> (<i>Power over Ethernet</i>) alimenta por el mismo cable: 802.3af da hasta 15,4 W por puerto, 802.3at (PoE+) 30 W y 802.3bt hasta 60 o 90 W.</p>`,
    formulas: [["VLAN utilizables", "VLAN ID de 12 bits → 2¹² = 4096 valores; útiles 1–4094"], ["Etiqueta 802.1Q", "4 B = TPID 0x8100 (16 bits) + prioridad (3) + DEI (1) + VLAN ID (12)"], ["Potencia PoE en el switch", "802.3af 15,4 W · 802.3at 30 W · 802.3bt 60/90 W por puerto"]],
    ejemplo: `<p><b>Un teléfono IP con un PC conectado detrás, en el puerto g0/7:</b></p>
<pre>SW1(config)# interface g0/7
SW1(config-if)# switchport mode access
SW1(config-if)# switchport access vlan 10
SW1(config-if)# switchport voice vlan 20
SW1(config-if)# spanning-tree portfast</pre>
<p>El teléfono recibe por CDP o LLDP la VLAN de voz, etiqueta su tráfico con la VLAN 20 y deja pasar sin etiqueta los datos del PC, que caen en la VLAN 10. Con <code>show interfaces g0/7 switchport</code> verás las dos VLAN.</p>`,
    error: "Dejar distinta la VLAN nativa en los dos extremos del troncal, o permitir en el troncal solo algunas VLAN y olvidar la VLAN que necesitan los usuarios del otro switch: el enlace sube, pero esa VLAN no pasa.",
    quiz: [
      { q: "¿Cuántas VLAN útiles permite el campo VLAN ID de 802.1Q?", o: ["4094", "1024", "4096", "256"], a: 0, d: 1, e: "12 bits dan 4096 valores; el 0 y el 4095 están reservados." },
      { q: "¿Qué comando muestra qué VLAN pasan por cada troncal?", o: ["show interfaces trunk", "show vlan brief", "show ip route", "show cdp neighbors"], a: 0, d: 1, e: "Lista los troncales, su VLAN nativa y las VLAN permitidas y activas." },
      { q: "Para que un switch multicapa sea la puerta de enlace de la VLAN 10 se configura…", o: ["Una SVI (interface vlan 10) con IP e ip routing", "Un puerto de acceso en la VLAN 1", "Una VLAN nativa", "Un EtherChannel"], a: 0, d: 2, e: "La SVI es la interfaz de capa 3 de la VLAN." },
      { q: "¿Qué comando convierte un puerto de switch en un puerto enrutado?", o: ["no switchport", "switchport mode trunk", "ip routing", "switchport access vlan 0"], a: 0, d: 2, e: "Con no switchport el puerto deja de ser de capa 2 y admite una IP." },
      { q: "¿Qué deben tener iguales los puertos de un EtherChannel?", o: ["Velocidad, dúplex y configuración de VLAN", "Solo la descripción", "La dirección MAC", "Nada, LACP lo ajusta todo"], a: 0, d: 2, e: "Si difieren, el puerto queda suspendido fuera del canal." },
      { q: "PoE+ (802.3at) entrega por puerto hasta…", o: ["30 W", "15,4 W", "90 W", "5 W"], a: 0, d: 2, e: "802.3af da 15,4 W; 802.3at, 30 W; 802.3bt, hasta 90 W." },
      { q: "Dos switches tienen LACP en modo passive en ambos extremos. ¿Qué pasa?", o: ["No se forma el EtherChannel", "Se forma normalmente", "Se forma con PAgP", "Uno pasa a active solo"], a: 0, d: 3, e: "Passive solo responde: hace falta que al menos un lado esté en active." },
      { q: "Con «switchport voice vlan 20» en un puerto de acceso de la VLAN 10, el PC detrás del teléfono envía…", o: ["Tramas sin etiqueta que caen en la VLAN 10", "Tramas etiquetadas con la VLAN 20", "Tramas etiquetadas con la VLAN 10", "Nada, el teléfono lo bloquea"], a: 0, d: 3, e: "Solo el teléfono etiqueta su voz; los datos del PC van sin etiqueta a la VLAN de acceso." },
      { q: "Un AP autónomo publica tres SSID, cada una en su VLAN. ¿Cómo debe ser el puerto del switch?", o: ["Troncal con esas tres VLAN permitidas", "Acceso en la VLAN 1", "Acceso en la VLAN de la primera SSID", "Puerto enrutado"], a: 0, d: 4, e: "El AP autónomo pone cada SSID en su VLAN y necesita recibirlas etiquetadas. Un AP con controlador en modo local usa acceso, porque los clientes viajan dentro del túnel CAPWAP." },
    ],
  },
  {
    id: "m40", fase: 7, icono: "🌳", titulo: "Spanning Tree: Rapid PVST+",
    resumen: "Cómo se elige el root bridge, roles y estados de los puertos, costes, PortFast y las protecciones BPDU guard, root guard y loop guard.",
    lab: "disponibilidad",
    teoria: `
<p>Los enlaces redundantes entre switches evitan que una sola falla corte la red, pero crean <b>bucles</b>: una difusión daría vueltas para siempre (<i>broadcast storm</i>) y las tablas MAC se volverían locas. <b>Spanning Tree</b> bloquea los enlaces sobrantes y los activa si falla el principal. <b>Rapid PVST+</b> es la versión de Cisco de RSTP (IEEE 802.1w) con un árbol por cada VLAN, y converge en segundos.</p>
<p><b>1. Elección del puente raíz</b> (<i>root bridge</i>). Gana el menor <b>Bridge ID</b> = prioridad + MAC. La prioridad vale 32768 por defecto, va en múltiplos de 4096 y se le suma el número de VLAN (<i>extended system ID</i>): en la VLAN 10 queda 32778. Si empatan, gana la MAC más baja, que suele ser el switch más viejo: por eso se fija la raíz a mano.</p>
<pre>SW1(config)# spanning-tree vlan 10 root primary
SW2(config)# spanning-tree vlan 10 root secondary</pre>
<p><code>root primary</code> pone la prioridad en 24576 (o 4096 por debajo de la raíz actual si ya es menor) y <code>root secondary</code> en 28672.</p>
<p><b>2. Roles de los puertos.</b></p>
<table class="t"><tr><th>Rol</th><th>Qué es</th><th>Estado</th></tr>
<tr><td>Raíz (root)</td><td>el camino más barato hacia la raíz, uno por switch no raíz</td><td>forwarding</td></tr>
<tr><td>Designado (designated)</td><td>el que reenvía hacia cada segmento; todos los de la raíz lo son</td><td>forwarding</td></tr>
<tr><td>Alterno (alternate)</td><td>camino de reserva hacia la raíz</td><td>discarding</td></tr>
<tr><td>Respaldo (backup)</td><td>reserva hacia un segmento compartido (raro)</td><td>discarding</td></tr></table>
<p><b>Estados en RSTP:</b> <i>discarding</i> (no reenvía), <i>learning</i> (aprende MAC) y <i>forwarding</i> (reenvía). El puerto raíz se elige por el menor <b>coste</b> acumulado; si empata, por el Bridge ID del vecino y luego por el ID de puerto.</p>
<p><b>3. Protecciones en los puertos de borde.</b></p>
<ul><li><b>PortFast</b>: el puerto de un PC pasa directo a forwarding, sin esperar.</li>
<li><b>BPDU guard</b>: si a un puerto PortFast le llega una BPDU (alguien conectó un switch), lo apaga en <i>err-disabled</i>.</li>
<li><b>Root guard</b>: en puertos designados hacia switches de acceso; si llega una BPDU mejor que la raíz, el puerto pasa a <i>root-inconsistent</i> y la raíz no cambia.</li>
<li><b>Loop guard</b>: en puertos raíz o alternos; si dejan de llegar BPDU (enlace unidireccional), el puerto pasa a <i>loop-inconsistent</i> en lugar de abrirse y crear un bucle.</li></ul>
<pre>SW3(config)# interface g0/5
SW3(config-if)# spanning-tree portfast
SW3(config-if)# spanning-tree bpduguard enable</pre>`,
    formulas: [["Bridge ID", "prioridad (múltiplo de 4096) + VLAN + MAC · por defecto 32768 + VLAN"], ["Costes de puerto (método corto)", "10 Mbit/s 100 · 100 Mbit/s 19 · 1 Gbit/s 4 · 10 Gbit/s 2"], ["Coste de la raíz", "coste hasta la raíz = suma de los costes de los puertos que reciben en el camino"]],
    ejemplo: `<p><b>¿Qué puerto bloquea?</b> SW1 es la raíz. SW2 y SW3 se unen a SW1 por enlaces de 1 Gbit/s y entre sí por otro de 1 Gbit/s.</p>
<p>SW2 llega a la raíz con coste 4 por su enlace directo (puerto raíz) y con coste 8 a través de SW3. SW3 igual. En el enlace SW2-SW3 los dos anuncian coste 4; empatan y gana el Bridge ID menor. Si SW2 tiene la prioridad o MAC menor, su puerto queda <b>designado</b> y el de SW3 queda <b>alterno</b> (discarding). <code>show spanning-tree vlan 10</code> lo confirma.</p>`,
    error: "No fijar la raíz y dejar que gane por MAC el switch más viejo o uno de acceso, con lo que el tráfico entre plantas da rodeos. Otro error común: activar PortFast en un puerto hacia otro switch.",
    quiz: [
      { q: "¿Qué switch se elige como root bridge?", o: ["El de menor Bridge ID (prioridad y luego MAC)", "El de mayor prioridad", "El que tiene más puertos", "El primero en encenderse"], a: 0, d: 1, e: "Gana el Bridge ID más bajo." },
      { q: "¿Para qué sirve PortFast?", o: ["Para que un puerto de host pase directo a forwarding", "Para bloquear bucles entre switches", "Para unir puertos en un canal", "Para cifrar BPDU"], a: 0, d: 1, e: "Evita que el PC espere a que el puerto pase por los estados de STP." },
      { q: "¿Cuáles son los estados de puerto en RSTP?", o: ["Discarding, learning y forwarding", "Blocking, listening, learning y forwarding", "Up y down", "Active y standby"], a: 0, d: 2, e: "RSTP junta blocking y listening en discarding." },
      { q: "Con el método corto, ¿qué coste STP tiene un enlace de 1 Gbit/s?", o: ["4", "19", "1", "100"], a: 0, d: 2, e: "10 Mbit/s = 100, 100 Mbit/s = 19, 1 Gbit/s = 4, 10 Gbit/s = 2." },
      { q: "Un puerto con PortFast y BPDU guard recibe una BPDU. ¿Qué ocurre?", o: ["El puerto pasa a err-disabled", "Se convierte en puerto raíz", "Pasa a alterno", "No ocurre nada"], a: 0, d: 2, e: "BPDU guard apaga el puerto porque detrás no debería haber un switch." },
      { q: "¿Qué prioridad tiene un switch sin configurar en la VLAN 10?", o: ["32778", "32768", "10", "4096"], a: 0, d: 3, e: "32768 de base más el extended system ID, que es el número de VLAN." },
      { q: "Root guard pone un puerto en root-inconsistent cuando…", o: ["Recibe una BPDU mejor que la de la raíz actual", "Deja de recibir BPDU", "Detecta un duplex mismatch", "Recibe una trama sin etiqueta"], a: 0, d: 3, e: "Así ningún switch de acceso puede quedarse con el papel de raíz." },
      { q: "¿Qué protección evita que un puerto alterno se abra cuando un enlace unidireccional deja de traer BPDU?", o: ["Loop guard", "BPDU guard", "PortFast", "Root guard"], a: 0, d: 4, e: "Sin BPDU, el puerto creería que no hay switch al otro lado y pasaría a forwarding; loop guard lo deja en loop-inconsistent." },
    ],
  },
  {
    id: "m41", fase: 7, icono: "6️⃣", titulo: "Direccionamiento IPv6",
    resumen: "Notación, tipos de dirección, tamaños de prefijo, EUI-64 modificado, SLAAC, NDP y la configuración básica en IOS.",
    lab: "subred",
    teoria: `
<p>IPv6 usa direcciones de <b>128 bits</b> escritas en 8 grupos de 4 cifras hexadecimales: <code>2001:0db8:0000:0000:0000:ff00:0042:8329</code>. Hay dos reglas para acortarlas: quitar los ceros a la izquierda de cada grupo y cambiar <b>una sola</b> racha de grupos en cero por <code>::</code>. La anterior queda <code>2001:db8::ff00:42:8329</code>.</p>
<p><b>Tipos de dirección</b> (<i>address types</i>). IPv6 no tiene difusión; usa multicast.</p>
<table class="t"><tr><th>Tipo</th><th>Prefijo</th><th>Para qué</th></tr>
<tr><td>Global unicast (GUA)</td><td>2000::/3</td><td>pública, enrutable en Internet</td></tr>
<tr><td>Unique local (ULA)</td><td>fc00::/7 (en la práctica fd00::/8)</td><td>privada, no sale a Internet</td></tr>
<tr><td>Link-local</td><td>fe80::/10</td><td>solo en el enlace; toda interfaz IPv6 tiene una</td></tr>
<tr><td>Multicast</td><td>ff00::/8</td><td>ff02::1 todos los nodos, ff02::2 todos los routers</td></tr>
<tr><td>Loopback / sin especificar</td><td>::1 / ::</td><td>el propio equipo / sin dirección todavía</td></tr></table>
<p><b>Anycast</b> es la misma dirección unicast en varios equipos: el paquete llega al más cercano.</p>
<p><b>Tamaños de prefijo</b> (<i>prefix sizing</i>). Una GUA se divide en prefijo global de enrutamiento, ID de subred e ID de interfaz. Lo habitual: el proveedor entrega un <b>/48</b> o <b>/56</b> a un sitio; cada LAN usa un <b>/64</b> (obligatorio para SLAAC); los enlaces entre routers pueden usar <b>/127</b> o /64; un host suelto, <b>/128</b>.</p>
<p><b>EUI-64 modificado.</b> Crea el ID de interfaz de 64 bits a partir de la MAC de 48: se parte la MAC en dos, se inserta <code>FFFE</code> en medio y se invierte el 7.º bit (bit U/L) del primer byte. MAC <code>00:1A:2B:3C:4D:5E</code> → <code>021A:2BFF:FE3C:4D5E</code>.</p>
<p><b>Cómo obtiene dirección un host.</b> Con <b>SLAAC</b> el host pide un <i>Router Solicitation</i> (a ff02::2), el router responde con un <i>Router Advertisement</i> que trae el prefijo /64, y el host arma su ID de interfaz (EUI-64 o aleatorio). Con <b>DHCPv6</b> sin estado recibe solo DNS; con DHCPv6 con estado recibe también la dirección. <b>NDP</b> (<i>Neighbor Discovery</i>, sobre ICMPv6) reemplaza a ARP con <i>Neighbor Solicitation</i> y <i>Neighbor Advertisement</i>.</p>
<pre>R1(config)# ipv6 unicast-routing
R1(config)# interface g0/0
R1(config-if)# ipv6 address 2001:db8:acad:1::1/64
R1(config-if)# ipv6 address 2001:db8:acad:2::/64 eui-64
R1# show ipv6 interface brief</pre>`,
    formulas: [["Subredes de un prefijo", "nº de subredes /m dentro de un /n = 2^(m − n)  (/56 → 256 redes /64)"], ["EUI-64 modificado", "MAC (48 bits) → mitad1 + FFFE + mitad2, invirtiendo el 7.º bit"], ["Tamaño de una LAN IPv6", "/64 → 2⁶⁴ ≈ 1,8·10¹⁹ direcciones de interfaz"]],
    ejemplo: `<p><b>Calcular el EUI-64 de la MAC 00:1A:2B:3C:4D:5E con el prefijo 2001:db8:acad:1::/64.</b></p>
<p>1. Partir la MAC: <code>001A2B</code> | <code>3C4D5E</code>. 2. Insertar FFFE: <code>001A2BFFFE3C4D5E</code>. 3. El primer byte 00 = 0000 0000; al invertir el 7.º bit queda 0000 0010 = 02.</p>
<p>Resultado: <code>2001:db8:acad:1:21a:2bff:fe3c:4d5e</code> (el 021a se escribe 21a al quitar el cero de la izquierda).</p>`,
    error: "Usar :: dos veces en la misma dirección (sería ambigua) o asignar a una LAN un prefijo distinto de /64 y luego no entender por qué los hosts no se autoconfiguran con SLAAC.",
    quiz: [
      { q: "¿Cuál es la forma abreviada de 2001:0db8:0000:0000:0000:0000:0000:0001?", o: ["2001:db8::1", "2001:db8:0:1", "2001::db8::1", "21:db8::1"], a: 0, d: 1, e: "Se quitan los ceros iniciales y la racha de grupos en cero se cambia por :: una vez." },
      { q: "¿Qué tipo de dirección empieza por fe80::/10?", o: ["Link-local", "Global unicast", "Multicast", "Unique local"], a: 0, d: 1, e: "Toda interfaz IPv6 genera una link-local; solo vale dentro del enlace." },
      { q: "¿Qué comando activa el enrutamiento IPv6 en un router IOS?", o: ["ipv6 unicast-routing", "ip routing", "ipv6 enable", "router ipv6"], a: 0, d: 1, e: "Sin él, el router no reenvía paquetes IPv6 ni envía RA." },
      { q: "¿Cuántas veces se puede usar :: en una dirección?", o: ["Una", "Dos", "Las que haga falta", "Ninguna"], a: 0, d: 2, e: "Si apareciera dos veces no se sabría cuántos ceros representa cada uno." },
      { q: "¿Qué protocolo reemplaza a ARP en IPv6?", o: ["NDP (Neighbor Discovery, sobre ICMPv6)", "DHCPv6", "SLAAC", "RIPng"], a: 0, d: 2, e: "Neighbor Solicitation y Neighbor Advertisement resuelven la MAC de un vecino." },
      { q: "¿Cuántas redes /64 caben en un /56?", o: ["256", "64", "8", "65 536"], a: 0, d: 2, e: "2^(64 − 56) = 2⁸ = 256." },
      { q: "¿Qué rango corresponde a las direcciones global unicast?", o: ["2000::/3", "fc00::/7", "ff00::/8", "fe80::/10"], a: 0, d: 2, e: "Las GUA son las públicas; hoy se asignan dentro de 2000::/3." },
      { q: "¿Cuál es el ID de interfaz EUI-64 de la MAC 00:1A:2B:3C:4D:5E?", o: ["021A:2BFF:FE3C:4D5E", "001A:2BFF:FE3C:4D5E", "021A:2B3C:4D5E:FFFE", "001A:2BFE:FF3C:4D5E"], a: 0, d: 3, e: "Se inserta FFFE en medio y se invierte el 7.º bit: 00 pasa a 02." },
      { q: "Una empresa quiere direcciones privadas IPv6 que no salgan a Internet. ¿Qué rango usa?", o: ["fd00::/8 (unique local)", "fe80::/10", "2001:db8::/32", "::1/128"], a: 0, d: 3, e: "Las ULA (fc00::/7, en la práctica fd00::/8) son el equivalente a las privadas de IPv4. 2001:db8::/32 es solo para documentación." },
      { q: "¿A qué dirección envía un host su Router Solicitation?", o: ["ff02::2 (todos los routers)", "ff02::1 (todos los nodos)", "fe80::1", "::"], a: 0, d: 4, e: "La solicitud va al grupo de todos los routers del enlace; el RA de respuesta suele ir a ff02::1." },
    ],
  },
  {
    id: "m42", fase: 7, icono: "🧭", titulo: "Tabla de rutas y rutas estáticas IPv4 e IPv6",
    resumen: "Leer show ip route (código, prefijo, distancia administrativa, métrica), coincidencia más larga y rutas estáticas de red, host, por defecto y flotantes.",
    lab: "dijkstra",
    teoria: `
<p>El router decide cada paquete mirando su <b>tabla de rutas</b> (<i>routing table</i>). Saber leerla es la mitad del trabajo de diagnóstico.</p>
<pre>R1# show ip route
Gateway of last resort is 10.0.12.2 to network 0.0.0.0
S*    0.0.0.0/0 [1/0] via 10.0.12.2
C     10.0.12.0/30 is directly connected, GigabitEthernet0/1
L     10.0.12.1/32 is directly connected, GigabitEthernet0/1
O     192.168.20.0/24 [110/2] via 10.0.12.2, 00:05:11, GigabitEthernet0/1
S     192.168.30.0/24 [1/0] via 10.0.12.2</pre>
<table class="t"><tr><th>Parte</th><th>Ejemplo</th><th>Qué dice</th></tr>
<tr><td>Código</td><td>C, L, S, O, S*</td><td>de dónde salió: conectada, local, estática, OSPF; el * marca la ruta por defecto</td></tr>
<tr><td>Prefijo</td><td>192.168.20.0/24</td><td>la red destino y su máscara</td></tr>
<tr><td>[AD/métrica]</td><td>[110/2]</td><td>distancia administrativa 110 (OSPF) y coste 2</td></tr>
<tr><td>Siguiente salto</td><td>via 10.0.12.2</td><td>a quién se lo entrega y por qué interfaz</td></tr></table>
<p><b>Cómo elige el router.</b> 1) Gana la <b>coincidencia más larga</b> (<i>longest prefix match</i>): para 192.168.20.7 prefiere un /24 antes que un /16 o la ruta /0. 2) Si dos fuentes dan el <b>mismo prefijo</b>, instala la de menor <b>distancia administrativa</b> (conectada 0, estática 1, eBGP 20, EIGRP 90, OSPF 110, RIP 120, iBGP 200). 3) Dentro del mismo protocolo, la de menor <b>métrica</b>. La <b>L</b> es la /32 de la propia IP de la interfaz.</p>
<p><b>Rutas estáticas.</b></p>
<ul><li><b>De red</b>: <code>ip route 192.168.30.0 255.255.255.0 10.0.12.2</code></li>
<li><b>De host</b>: máscara /32, <code>ip route 192.168.30.10 255.255.255.255 10.0.12.2</code></li>
<li><b>Por defecto</b>: <code>ip route 0.0.0.0 0.0.0.0 10.0.12.2</code>, la «puerta de último recurso».</li>
<li><b>Flotante</b> (<i>floating</i>): una ruta de reserva con una distancia administrativa más alta que la principal, que solo entra si la principal desaparece: <code>ip route 0.0.0.0 0.0.0.0 10.0.13.2 200</code>.</li></ul>
<p>En una interfaz Ethernet conviene dar el siguiente salto (o interfaz y siguiente salto juntos). Si solo se pone la interfaz de salida, el router trata cada destino como conectado y depende de que el vecino responda ARP por todos (<i>proxy ARP</i>).</p>
<p><b>IPv6</b> funciona igual: <code>ipv6 route 2001:db8:acad:30::/64 2001:db8:acad:12::2</code>, la ruta por defecto es <code>ipv6 route ::/0 2001:db8:acad:12::2</code> y se ve con <code>show ipv6 route</code>. Si el siguiente salto es una link-local, hay que indicar también la interfaz de salida.</p>`,
    formulas: [["Regla de elección", "1.º prefijo más largo · 2.º menor distancia administrativa · 3.º menor métrica"], ["Distancias administrativas", "conectada 0 · estática 1 · eBGP 20 · EIGRP 90 · OSPF 110 · RIP 120 · iBGP 200"], ["Ruta flotante", "AD de la flotante > AD de la ruta principal (p. ej., 200 > 110)"]],
    ejemplo: `<p><b>Doble salida a Internet.</b> R1 aprende la ruta por defecto por OSPF a través del ISP principal y quiere usar un segundo enlace solo si falla el primero.</p>
<pre>R1(config)# ip route 0.0.0.0 0.0.0.0 203.0.113.1 200</pre>
<p>Mientras la ruta OSPF (AD 110) exista, la estática con AD 200 queda fuera de la tabla. Si OSPF la pierde, la estática entra sola. Con AD 1 (sin el 200), la estática ganaría siempre y el enlace principal no se usaría.</p>`,
    error: "Escribir una ruta flotante con una distancia administrativa menor que la de la ruta principal (o sin ponerla, que vale 1): deja de ser reserva y le quita el tráfico al enlace principal.",
    quiz: [
      { q: "En «O 192.168.20.0/24 [110/2]», ¿qué significa el 110?", o: ["La distancia administrativa de OSPF", "La métrica", "El número de saltos", "El número de proceso"], a: 0, d: 1, e: "El formato es [distancia administrativa/métrica]." },
      { q: "¿Qué máscara lleva una ruta estática de host?", o: ["255.255.255.255 (/32)", "255.255.255.0", "0.0.0.0", "255.255.255.252"], a: 0, d: 1, e: "Una ruta de host apunta a una sola dirección." },
      { q: "Un paquete va a 10.1.1.5. Hay rutas a 10.0.0.0/8, 10.1.0.0/16 y 10.1.1.0/24. ¿Cuál usa?", o: ["10.1.1.0/24", "10.0.0.0/8", "10.1.0.0/16", "La de menor métrica"], a: 0, d: 2, e: "Gana la coincidencia más larga, sin importar la distancia administrativa." },
      { q: "¿Qué indica el código L en show ip route?", o: ["La dirección /32 de la propia interfaz del router", "Una ruta aprendida por LDP", "Una ruta de último recurso", "Una ruta flotante"], a: 0, d: 2, e: "C es la red conectada; L, la dirección local de esa interfaz." },
      { q: "¿Cuál es la ruta por defecto de IPv6?", o: ["ipv6 route ::/0 2001:db8:acad:12::2", "ipv6 route 0.0.0.0/0 ...", "ipv6 route ff00::/8 ...", "ipv6 default-gateway ::1"], a: 0, d: 2, e: "En IPv6 la ruta por defecto es el prefijo ::/0." },
      { q: "¿Qué distancia administrativa sirve para una ruta estática flotante de reserva de una ruta OSPF?", o: ["Cualquiera mayor que 110, por ejemplo 200", "1", "90", "Menor que 110"], a: 0, d: 3, e: "Solo entra en la tabla cuando desaparece la ruta con menor AD." },
      { q: "Un router tiene 172.16.0.0/16 por OSPF (métrica 20) y 172.16.0.0/16 estática. ¿Cuál instala?", o: ["La estática, por su AD 1", "La OSPF, por tener métrica", "Las dos, balanceando", "Ninguna"], a: 0, d: 3, e: "Mismo prefijo: decide la distancia administrativa, no la métrica." },
      { q: "¿Por qué conviene dar el siguiente salto en una ruta estática por una interfaz Ethernet?", o: ["Porque solo con la interfaz el router depende del proxy ARP del vecino para cada destino", "Porque IOS no admite la interfaz de salida", "Porque así la AD baja a 0", "Porque si no, la ruta no se guarda"], a: 0, d: 4, e: "Con solo la interfaz, cada destino se trata como conectado y hace falta ARP por cada uno." },
    ],
  },
  {
    id: "m43", fase: 7, icono: "🛣️", titulo: "OSPFv2, OSPFv3 y redundancia de puerta de enlace",
    resumen: "OSPF de área única: vecinos, router ID, DR/BDR, tipos de red y costes; OSPFv3 para IPv6; HSRP y VRRP.",
    lab: "dijkstra",
    teoria: `
<p><b>OSPF</b> es un protocolo de <b>estado de enlace</b>: cada router conoce el mapa del área y calcula con Dijkstra el camino más barato. El CCNA pide <b>área única</b> (área 0) en IPv4 (OSPFv2) y en IPv6 (OSPFv3).</p>
<p><b>Router ID (RID).</b> Es un número de 32 bits con forma de IPv4 que identifica al router. Se elige así: 1) el comando <code>router-id</code>; 2) si no hay, la IP más alta de una <b>loopback</b>; 3) si no hay, la IP más alta de una interfaz activa. Si se cambia, hay que reiniciar el proceso (<code>clear ip ospf process</code>).</p>
<p><b>Adyacencias.</b> Los vecinos se descubren con paquetes <i>Hello</i> (cada 10 s; se dan por muertos a los 40 s en redes broadcast y punto a punto). Para hacerse vecinos deben coincidir: área, subred y máscara, temporizadores hello/dead, autenticación y tipo de área; además, para llegar a FULL, el MTU. Los estados son Down → Init → 2-Way → ExStart → Exchange → Loading → <b>Full</b>.</p>
<p><b>Tipos de red.</b> En una red <b>broadcast</b> (Ethernet) se elige un <b>DR</b> y un <b>BDR</b> para que no todos intercambien con todos: gana la mayor prioridad de interfaz (1 por defecto; 0 = nunca DR) y, si empatan, el mayor RID. La elección no es preferente: un router nuevo con prioridad mayor no desplaza al DR actual. Los demás (<i>DROTHER</i>) llegan a FULL con el DR y el BDR y se quedan en <b>2-Way</b> entre sí, y eso es normal. En un enlace <b>punto a punto</b> no hay DR ni BDR; entre dos routers por Ethernet se puede forzar con <code>ip ospf network point-to-point</code>.</p>
<pre>R1(config)# router ospf 1
R1(config-router)# router-id 1.1.1.1
R1(config-router)# network 10.0.12.0 0.0.0.3 area 0
R1(config)# interface g0/0
R1(config-if)# ip ospf 1 area 0
R1(config-if)# ip ospf priority 100</pre>
<p><b>Coste.</b> coste = ancho de banda de referencia / ancho de banda de la interfaz, con referencia de 100 Mbit/s. Así FastEthernet, Gigabit y 10 Gigabit valen todos 1; se arregla con <code>auto-cost reference-bandwidth 10000</code> en todos los routers.</p>
<p><b>OSPFv3</b> (para IPv6) se activa en cada interfaz con <code>ipv6 ospf 1 area 0</code>, usa las direcciones link-local como siguiente salto y sigue necesitando un RID de 32 bits: si el router no tiene ninguna IPv4, hay que poner <code>router-id</code> a mano en <code>ipv6 router ospf 1</code>.</p>
<p><b>Redundancia de puerta de enlace (FHRP).</b> Los PC tienen una sola puerta de enlace. Con <b>HSRP</b> (de Cisco) o <b>VRRP</b> (estándar IETF) dos routers comparten una <b>IP virtual</b> y una MAC virtual: uno atiende y el otro espera para tomar el relevo.</p>
<table class="t"><tr><th></th><th>HSRP</th><th>VRRP</th></tr>
<tr><td>Origen</td><td>Cisco</td><td>estándar abierto (RFC 5798)</td></tr>
<tr><td>Roles</td><td>Active / Standby</td><td>Master / Backup</td></tr>
<tr><td>Prioridad por defecto</td><td>100 (gana la mayor)</td><td>100 (gana la mayor)</td></tr>
<tr><td>Preferencia (preempt)</td><td>desactivada por defecto</td><td>activada por defecto</td></tr>
<tr><td>MAC virtual</td><td>0000.0c07.acXX (v1)</td><td>0000.5e00.01XX</td></tr></table>
<pre>R1(config-if)# standby 10 ip 192.168.10.1
R1(config-if)# standby 10 priority 110
R1(config-if)# standby 10 preempt
R1# show standby brief</pre>`,
    formulas: [["Coste OSPF", "coste = referencia / ancho de banda · por defecto 100 Mbit/s → Fa, Gi y Te valen 1"], ["Máscara comodín para network", "wildcard = 255.255.255.255 − máscara  (/30 → 0.0.0.3)"], ["MAC virtual de HSRPv1", "0000.0c07.ac + nº de grupo en hexadecimal (grupo 10 → 0a)"]],
    ejemplo: `<p><b>Tres routers en la misma VLAN.</b> R1 (RID 1.1.1.1), R2 (2.2.2.2) y R3 (3.3.3.3), todos con prioridad 1, arrancan a la vez.</p>
<p>Gana el mayor RID: R3 es el DR y R2 el BDR. R1 queda como DROTHER y llega a FULL con los dos. Si hubiera un cuarto router, R1 y ese cuarto se quedarían en 2-Way entre sí. Si después se pone <code>ip ospf priority 255</code> en R1, R3 sigue de DR hasta que caiga o se reinicie el proceso: la elección no es preferente.</p>
<pre>R1# show ip ospf neighbor
Neighbor ID  Pri  State        Address
2.2.2.2       1   FULL/BDR     192.168.1.2
3.3.3.3       1   FULL/DR      192.168.1.3</pre>`,
    error: "Pensar que dos DROTHER atascados en 2-WAY son un fallo: en una red broadcast es lo normal. El fallo real es un vecino que no pasa de INIT o EXSTART, casi siempre por temporizadores, máscara o MTU distintos.",
    quiz: [
      { q: "¿Cuál es el estándar abierto de redundancia de puerta de enlace?", o: ["VRRP", "HSRP", "GLBP", "CDP"], a: 0, d: 1, e: "HSRP y GLBP son de Cisco; VRRP es del IETF." },
      { q: "Sin el comando router-id, ¿qué usa OSPF como RID?", o: ["La IP más alta de una loopback y, si no hay, la de una interfaz activa", "La MAC más baja", "La primera interfaz configurada", "Siempre 0.0.0.0"], a: 0, d: 2, e: "Orden: router-id manual, loopback más alta, interfaz activa más alta." },
      { q: "En una red broadcast, ¿cómo se elige el DR?", o: ["Mayor prioridad de interfaz y, si empatan, mayor RID", "Menor RID", "El router con más interfaces", "El primero que envía un Hello"], a: 0, d: 2, e: "Con prioridad 0 un router nunca será DR ni BDR." },
      { q: "En un enlace punto a punto, ¿cuántos DR se eligen?", o: ["Ninguno", "Uno", "Uno y un BDR", "Uno por cada lado"], a: 0, d: 2, e: "El DR solo tiene sentido en redes multiacceso." },
      { q: "Dos routers no forman adyacencia: uno usa hello 10 y el otro hello 5. ¿Por qué?", o: ["Los temporizadores hello/dead deben coincidir", "Les falta una ruta por defecto", "El RID es demasiado alto", "OSPF no admite hello 5"], a: 0, d: 2, e: "Área, subred, temporizadores y autenticación deben coincidir." },
      { q: "¿Qué comando de verificación muestra el estado Active o Standby de HSRP?", o: ["show standby brief", "show vrrp", "show ip ospf neighbor", "show ip interface brief"], a: 0, d: 2, e: "Muestra grupo, prioridad, estado, router activo y la IP virtual." },
      { q: "Dos routers DROTHER en la misma VLAN se ven en estado 2-WAY. ¿Qué pasa?", o: ["Nada: es lo normal entre DROTHER", "Hay un error de MTU", "La autenticación no coincide", "Falta el área 0"], a: 0, d: 3, e: "Los DROTHER solo forman adyacencia completa con el DR y el BDR." },
      { q: "Con la referencia por defecto, ¿qué coste OSPF tiene una interfaz de 10 Gbit/s?", o: ["1", "0,01", "10", "100"], a: 0, d: 3, e: "100/10 000 da menos de 1 y OSPF lo redondea a 1: por eso se sube la referencia." },
      { q: "¿Cómo se activa OSPFv3 en una interfaz?", o: ["ipv6 ospf 1 area 0", "network 2001:db8::/64 area 0", "ospfv3 enable", "ip ospf 1 area 0"], a: 0, d: 3, e: "OSPFv3 se configura por interfaz, no con network." },
      { q: "R2 tiene prioridad HSRP 110 y R1 100. R2 se reinicia, R1 toma el relevo y R2 vuelve. ¿Quién queda activo si nadie configuró preempt?", o: ["R1", "R2", "Los dos", "Ninguno"], a: 0, d: 4, e: "En HSRP la preferencia está desactivada por defecto: el activo actual se queda aunque vuelva uno con más prioridad." },
    ],
  },
];
