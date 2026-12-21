// Módulos añadidos al fusionar TeleClau y Telecomall (m33–m36, temas que solo tenía Telecomall)
// y el módulo práctico de routers y switches con comandos estilo Cisco IOS (m37).
// Los ids siguen la numeración, pero temario.js los ordena por fase dentro de la ruta.
export const MODULOS_4 = [
  {
    id: "m33", fase: 4, icono: "🔌", titulo: "Medios guiados: par trenzado y coaxial",
    resumen: "Cables de cobre, categorías, impedancia, atenuación, diafonía y el cobre en el acceso.",
    lab: "tlinea",
    teoria: `
<p><b>Par trenzado.</b> Dos hilos trenzados: el trenzado hace que las interferencias afecten igual a ambos y se cancelen en el receptor diferencial. <b>UTP</b> (sin apantallar) y <b>FTP/STP</b> (con pantalla). Impedancia típica: 100 Ω.</p>
<table class="t"><tr><th>Categoría</th><th>Ancho de banda</th><th>Ethernet</th></tr>
<tr><td>Cat 5e</td><td>100 MHz</td><td>1 Gbit/s a 100 m</td></tr>
<tr><td>Cat 6</td><td>250 MHz</td><td>10 Gbit/s hasta 55 m</td></tr>
<tr><td>Cat 6A</td><td>500 MHz</td><td>10 Gbit/s a 100 m</td></tr>
<tr><td>Cat 8</td><td>2000 MHz</td><td>25/40 Gbit/s a 30 m (centros de datos)</td></tr></table>
<p>Conector <b>RJ45</b> y normas de cableado TIA-568 A/B. Un cable directo une equipos distintos (PC–switch) y uno cruzado equipos iguales, aunque hoy casi todos los puertos detectan el tipo solos (Auto-MDIX).</p>
<p><b>Coaxial.</b> Conductor central, dieléctrico, malla y cubierta: muy buen apantallamiento. <b>75 Ω</b> para TV y redes de cable (HFC); <b>50 Ω</b> para radiofrecuencia y antenas. La atenuación crece con la frecuencia, aproximadamente con √f, por el efecto pelicular.</p>
<p><b>Cuando el cable es largo comparado con λ</b> hay que tratarlo como una línea de transmisión con impedancia característica Z₀. Si la carga no está adaptada, parte de la potencia se refleja y aparecen ondas estacionarias (ROE o VSWR). Una antena bien adaptada tiene VSWR &lt; 1,5.</p>
<p><b>Perturbaciones.</b> Atenuación (dB/100 m), <b>diafonía</b> entre pares (NEXT en el extremo cercano y FEXT en el lejano), retardo (≈ 5 ns/m), pérdida de retorno por desadaptación y ruido electromagnético externo. Un <b>certificador de cableado</b> mide todo esto.</p>
<p><b>Cobre en el acceso.</b> El par telefónico lleva la voz (0–4 kHz) y xDSL en frecuencias superiores, separados por un <b>splitter</b>. VDSL2 llega a ~100 Mbit/s a pocos cientos de metros y G.fast a ~1 Gbit/s en menos de 100 m: por eso el cobre sobrevive en el último tramo del edificio.</p>`,
    formulas: [["Coeficiente de reflexión", "Γ = (Z<sub>L</sub> − Z<sub>0</sub>) / (Z<sub>L</sub> + Z<sub>0</sub>)"], ["Relación de onda estacionaria", "VSWR = (1 + |Γ|) / (1 − |Γ|)"], ["Pérdida de retorno", "RL = −20·log|Γ| &nbsp;(dB)"], ["Atenuación de un cable", "Pérdida = α (dB/100 m) · L / 100"]],
    ejemplo: `<p><b>Antena de 75 Ω conectada a un cable de 50 Ω.</b> Γ = (75 − 50)/(75 + 50) = 0,2 → VSWR = 1,2/0,8 = 1,5. Se refleja |Γ|² = 4 % de la potencia y la pérdida de retorno es −20·log 0,2 = 14 dB.</p>`,
    error: "Mezclar cable de 75 Ω y de 50 Ω pensando que «el coaxial es todo igual». La desadaptación genera reflexiones y pérdidas.",
    quiz: [
      { q: "¿Para qué sirve el trenzado de los pares?", o: ["Aumentar la resistencia", "Cancelar interferencias y diafonía", "Bajar el precio", "Transportar más corriente"], a: 1, d: 1, e: "El ruido se induce por igual en ambos hilos y se cancela en el receptor diferencial." },
      { q: "¿Qué categoría permite 10 Gbit/s a 100 m?", o: ["Cat 5e", "Cat 6", "Cat 6A", "Cat 3"], a: 2, d: 2, e: "Cat 6 solo llega a unos 55 m a 10 Gbit/s; Cat 6A llega a 100 m." },
      { q: "Impedancia típica del coaxial de TV:", o: ["50 Ω", "75 Ω", "100 Ω", "300 Ω"], a: 1, d: 1, e: "75 Ω en TV y redes de cable; 50 Ω en RF y antenas." },
      { q: "Una carga perfectamente adaptada tiene un VSWR de…", o: ["0", "1", "∞", "−1"], a: 1, d: 2, e: "Γ = 0 → VSWR = 1." },
      { q: "La atenuación de un coaxial al subir la frecuencia…", o: ["Baja", "Sube", "No cambia", "Se anula"], a: 1, d: 1, e: "El efecto pelicular y las pérdidas del dieléctrico crecen con la frecuencia." },
      { q: "Una carga de 100 Ω en una línea de 50 Ω tiene una pérdida de retorno de…", o: ["9,5 dB", "3 dB", "6 dB", "20 dB"], a: 0, d: 3, e: "Γ = 50/150 = 1/3 → RL = −20·log(1/3) ≈ 9,5 dB." },
      { q: "La diafonía medida en el mismo extremo donde se inyecta la señal se llama…", o: ["NEXT", "FEXT", "Pérdida de retorno", "Skew"], a: 0, d: 3, e: "Near-End CrossTalk: el acoplamiento hacia el par vecino en el extremo cercano." },
    ],
  },
  {
    id: "m34", fase: 5, icono: "📶", titulo: "Wi-Fi, Bluetooth e IoT",
    resumen: "Redes inalámbricas locales y de bajo consumo: 802.11, Bluetooth, Zigbee, Thread, LoRaWAN y NB-IoT.",
    lab: "enlace",
    teoria: `
<p><b>Wi-Fi (IEEE 802.11).</b> <b>Wi-Fi 4</b> (802.11n): 2,4/5 GHz, MIMO, 600 Mbit/s. <b>Wi-Fi 5</b> (ac): 5 GHz, canales de 80/160 MHz, 256-QAM, ~3,5 Gbit/s. <b>Wi-Fi 6/6E</b> (ax): OFDMA, 1024-QAM, MU-MIMO de subida, TWT para ahorrar batería y la banda de 6 GHz en 6E. <b>Wi-Fi 7</b> (be): canales de 320 MHz, 4096-QAM y <b>MLO</b> (varias bandas a la vez).</p>
<p><b>Canales en 2,4 GHz.</b> Canales de 20 MHz separados solo 5 MHz: en América se usan <b>1, 6 y 11</b>, los únicos que no se solapan. En 5 y 6 GHz hay muchos más canales y menos interferencia, a cambio de menos alcance a través de paredes.</p>
<p><b>Acceso al medio.</b> <b>CSMA/CA</b> con esperas aleatorias y ACK, y opcionalmente RTS/CTS para el problema del <i>nodo oculto</i>. <b>Seguridad:</b> WEP (roto) → WPA → <b>WPA2</b> (AES-CCMP) → <b>WPA3</b> (SAE, resistente a ataques de diccionario). En empresas, WPA2/3-Enterprise autentica a cada usuario con 802.1X y RADIUS.</p>
<p><b>Bluetooth.</b> 2,4 GHz con <b>saltos de frecuencia</b> (79 canales de 1 MHz, 1600 saltos/s). El clásico se usa para audio; <b>Bluetooth Low Energy</b> (BLE, 40 canales de 2 MHz) para sensores y relojes con pilas de botón.</p>
<p><b>IoT de corto alcance.</b> <b>Zigbee</b> y <b>Thread</b> (802.15.4, redes malladas de domótica; Thread es la base de <b>Matter</b>), <b>Z-Wave</b>, <b>NFC</b> (13,56 MHz, pocos cm: pagos) y <b>RFID</b>.</p>
<p><b>LPWAN: largo alcance y bajo consumo.</b> <b>LoRaWAN</b> (bandas sin licencia, espectro ensanchado chirp, kilómetros de alcance, pocos bytes por mensaje y años de batería) y las versiones celulares <b>NB-IoT</b> y <b>LTE-M</b> en bandas con licencia. El compromiso: alcance y batería a cambio de muy poca velocidad.</p>`,
    formulas: [["Canales sin solape en 2,4 GHz", "separación ≥ 25 MHz → canales 1, 6 y 11"], ["Tasa física OFDM", "R = N<sub>sub</sub> · log<sub>2</sub>M · r<sub>código</sub> · N<sub>flujos</sub> / T<sub>símbolo</sub>"], ["Frecuencia del canal n (2,4 GHz)", "f = 2407 + 5·n &nbsp;MHz"]],
    ejemplo: `<p><b>¿Qué frecuencia central tiene el canal 6?</b> f = 2407 + 5·6 = 2437 MHz. El canal 11 está en 2462 MHz: 25 MHz más arriba, por eso no se solapan con canales de 20 MHz.</p><p>Un sensor LoRaWAN que envía 20 bytes cada 15 minutos puede durar más de 5 años con dos pilas AA y llegar a una pasarela a 10 km en campo abierto, pero nunca podría transmitir vídeo.</p>`,
    error: "Pensar que un canal Wi-Fi más ancho siempre es mejor. En edificios con muchas redes, un canal de 160 MHz recibe más interferencias y a veces 40–80 MHz rinde más.",
    quiz: [
      { q: "¿Qué canales de 2,4 GHz no se solapan?", o: ["1, 2 y 3", "1, 6 y 11", "2, 7 y 12", "Todos"], a: 1, d: 1, e: "Están separados 25 MHz." },
      { q: "Wi-Fi 6 corresponde a…", o: ["802.11n", "802.11ac", "802.11ax", "802.11be"], a: 2, d: 1, e: "6 = ax; 7 = be; 5 = ac; 4 = n." },
      { q: "¿Qué tecnología está pensada para sensores a kilómetros con años de batería?", o: ["Wi-Fi 7", "LoRaWAN", "Bluetooth clásico", "5G eMBB"], a: 1, d: 1, e: "LoRaWAN es una LPWAN: mucho alcance y consumo mínimo, poca velocidad." },
      { q: "WPA3 sustituye la clave precompartida de WPA2 por…", o: ["WEP", "SAE", "TKIP", "Filtrado MAC"], a: 1, d: 2, e: "Simultaneous Authentication of Equals: resiste ataques de diccionario fuera de línea." },
      { q: "Bluetooth combate las interferencias con…", o: ["CDMA", "Saltos de frecuencia", "Polarización circular", "DWDM"], a: 1, d: 1, e: "Frequency Hopping: salta 1600 veces por segundo entre 79 canales." },
      { q: "RTS/CTS en Wi-Fi resuelve principalmente el problema del…", o: ["Nodo oculto", "Multitrayecto", "Efecto Doppler", "Aliasing"], a: 0, d: 3, e: "Dos estaciones que no se oyen entre sí reservan el canal a través del punto de acceso." },
      { q: "¿Qué frecuencia central tiene el canal 11 de 2,4 GHz?", o: ["2462 MHz", "2412 MHz", "2437 MHz", "2484 MHz"], a: 0, d: 3, e: "f = 2407 + 5·11 = 2462 MHz." },
    ],
  },
  {
    id: "m35", fase: 6, icono: "🛠️", titulo: "Gestión, operación y medidas de red",
    resumen: "Monitorización, SNMP, disponibilidad, SLA, herramientas de diagnóstico e instrumentos de medida.",
    lab: "disponibilidad",
    teoria: `
<p><b>Modelo FCAPS</b> (UIT-T M.3400): las cinco áreas de la gestión de redes son <b>F</b>allos, <b>C</b>onfiguración, <b>A</b>ccounting (contabilidad), <b>P</b>restaciones y <b>S</b>eguridad. Los operadores trabajan desde un <b>NOC</b> (centro de operaciones de red).</p>
<p><b>Protocolos de gestión.</b> <b>SNMP</b> (gestor y agentes, MIB, mensajes GET/SET/TRAP; conviene la v3, que cifra), <b>Syslog</b> (registros), <b>NetFlow/IPFIX</b> (quién habla con quién) y, en redes modernas, <b>NETCONF/RESTCONF con modelos YANG</b> y telemetría en streaming.</p>
<p><b>Disponibilidad.</b> <code>A = MTBF / (MTBF + MTTR)</code>. «Cinco nueves» (99,999 %) son unos 5,3 minutos de caída al año; 99,9 % son unas 8,8 horas. En serie A = A₁·A₂; en paralelo (redundancia) A = 1 − (1 − A₁)(1 − A₂).</p>
<p><b>SLA.</b> El acuerdo de nivel de servicio fija disponibilidad, latencia, pérdidas, tiempo de reparación y penalizaciones si el operador no cumple.</p>
<p><b>Herramientas de diagnóstico.</b> <code>ping</code> (alcance y RTT), <code>traceroute</code>/<code>tracert</code> (saltos, usando el TTL), <code>nslookup</code>/<code>dig</code> (DNS), <code>ipconfig</code>/<code>ip addr</code>, <code>netstat</code>/<code>ss</code> (conexiones), <code>iperf</code> (rendimiento) y <b>Wireshark</b> (captura de paquetes).</p>
<p><b>Instrumentos de medida.</b> Multímetro, <b>osciloscopio</b> (dominio del tiempo), <b>analizador de espectro</b> (dominio de la frecuencia), <b>analizador vectorial de redes</b> (VNA: parámetros S y VSWR), medidor de potencia óptica, <b>OTDR</b> y certificador de cableado.</p>
<p><b>Metodología de averías: de abajo arriba.</b> Físico (¿luz en el puerto, cable bien?) → enlace (¿MAC aprendida, VLAN correcta?) → red (¿IP, máscara, puerta de enlace, ruta?) → transporte (¿puerto abierto, cortafuegos?) → aplicación (¿DNS, servicio activo?).</p>`,
    formulas: [["Disponibilidad", "A = MTBF / (MTBF + MTTR)"], ["Elementos en serie", "A = A<sub>1</sub> · A<sub>2</sub> · …"], ["Elementos en paralelo", "A = 1 − (1 − A<sub>1</sub>)(1 − A<sub>2</sub>)"], ["Caída anual", "(1 − A) × 525 600 min"]],
    ejemplo: `<p><b>Dos routers de 99,9 % en paralelo:</b> A = 1 − 0,001² = 99,9999 %, unos 32 s de caída al año, frente a las ~8,8 h de uno solo. La redundancia compensa.</p>`,
    error: "Concluir que «la red falla» porque no responde un ping. Muchos equipos y cortafuegos bloquean ICMP: hay que comprobar el servicio real (puerto, aplicación).",
    quiz: [
      { q: "¿Qué herramienta muestra los routers intermedios hasta un destino?", o: ["ping", "traceroute", "nslookup", "netstat"], a: 1, d: 1, e: "Envía paquetes con TTL creciente y cada router que lo agota responde." },
      { q: "99,999 % de disponibilidad equivale a unos…", o: ["5 min de caída al año", "5 h al año", "1 día al año", "52 min al año"], a: 0, d: 2, e: "0,00001 × 525 600 ≈ 5,3 min." },
      { q: "La versión de SNMP que cifra y autentica es…", o: ["v1", "v2c", "v3", "Ninguna"], a: 2, d: 2, e: "SNMPv3 incorpora seguridad (USM)." },
      { q: "¿Qué instrumento mide en el dominio de la frecuencia?", o: ["Osciloscopio", "Analizador de espectro", "Multímetro", "OTDR"], a: 1, d: 1, e: "Muestra potencia frente a frecuencia." },
      { q: "Dos elementos en serie de 99 % dan una disponibilidad de…", o: ["99 %", "98,01 %", "99,99 %", "198 %"], a: 1, d: 2, e: "0,99 × 0,99 = 0,9801." },
      { q: "Un equipo con MTBF = 9990 h y MTTR = 10 h tiene una disponibilidad de…", o: ["99,9 %", "99 %", "99,99 %", "90 %"], a: 0, d: 3, e: "9990 / 10 000 = 0,999." },
    ],
  },
  {
    id: "m36", fase: 6, icono: "🚀", titulo: "Tendencias: 6G, IA, cuántica y más",
    resumen: "Hacia dónde van las telecomunicaciones en la próxima década.",
    lab: "satelite",
    teoria: `
<p><b>6G.</b> Se estandariza en 3GPP hacia 2028–2030. Objetivos: picos de 100 Gbit/s a 1 Tbit/s, latencias por debajo del milisegundo, bandas de <b>7–24 GHz</b> (FR3) y sub-THz, <b>comunicación y detección integradas</b> (la red como radar), superficies inteligentes reconfigurables (RIS) y eficiencia energética.</p>
<p><b>Redes no terrestres (NTN).</b> Satélites LEO, plataformas de gran altitud (HAPS) y drones integrados en la red móvil. Desde la versión 17 de 3GPP, un móvil normal puede conectarse directamente a un satélite (<b>direct-to-device</b>) en zonas sin cobertura.</p>
<p><b>IA en las redes.</b> Optimización automática de la radio (el RIC de Open RAN), mantenimiento predictivo, detección de anomalías y ataques, ahorro de energía apagando celdas en horas valle y redes que se configuran según la intención del operador. A la vez, las redes deben transportar el enorme tráfico entre centros de datos que entrenan modelos de IA.</p>
<p><b>Comunicaciones cuánticas.</b> La <b>distribución cuántica de claves</b> (QKD) detecta cualquier escucha por las leyes de la física; ya hay enlaces por fibra y por satélite. En paralelo, la <b>criptografía postcuántica</b> protege frente a los futuros ordenadores cuánticos.</p>
<p><b>Nueva óptica.</b> <b>Li-Fi</b> (datos por luz visible), enlaces láser entre satélites y fibras de <b>núcleo hueco</b> (la luz viaja por aire: ~30 % menos latencia) o multinúcleo para multiplicar la capacidad.</p>
<p><b>Sostenibilidad.</b> Las TIC consumen en torno al 2–4 % de la electricidad mundial. Se trabaja en equipos más eficientes, apagado inteligente, refrigeración líquida y en usar las telecomunicaciones para reducir emisiones en otros sectores.</p>`,
    formulas: [["Retardo en fibra", "t = L · n / c &nbsp;(n ≈ 1,47 en vidrio; ≈ 1 en núcleo hueco)"], ["Longitud de onda en sub-THz", "λ = c / f &nbsp;(300 GHz → 1 mm)"], ["Retardo de ida a un satélite LEO", "t ≈ h / c &nbsp;(550 km → 1,8 ms)"]],
    ejemplo: `<p><b>¿Cuánta latencia ahorra la fibra de núcleo hueco en 1000 km?</b> Vidrio: 1000 km × 1,47 / 3×10⁵ km/s = 4,9 ms. Núcleo hueco: ≈ 3,3 ms. Se ahorran 1,6 ms en un solo sentido, algo valioso para bolsas y centros de datos.</p>`,
    error: "Pensar que cada «G» sustituye de golpe a la anterior. Conviven durante años: 2G y 4G siguen dando servicio mientras se despliega 5G, y 6G reutilizará buena parte de la red 5G.",
    quiz: [
      { q: "¿Qué propone la comunicación y detección integradas de 6G?", o: ["Usar la red también como sensor o radar", "Eliminar las antenas", "Volver a la telefonía analógica", "Usar solo cable"], a: 0, d: 2, e: "La misma señal comunica y detecta objetos y movimiento." },
      { q: "La QKD protege las claves mediante…", o: ["Contraseñas largas", "Las leyes de la física cuántica", "Cortafuegos", "Compresión"], a: 1, d: 1, e: "Medir un estado cuántico lo altera: la escucha se detecta." },
      { q: "Las redes no terrestres (NTN) incluyen…", o: ["Solo fibra submarina", "Satélites, HAPS y drones", "Solo Wi-Fi", "Redes eléctricas"], a: 1, d: 1, e: "Plataformas en el aire y en el espacio integradas en la red móvil." },
      { q: "La fibra de núcleo hueco reduce sobre todo…", o: ["El precio", "La latencia", "El número de fibras", "La potencia del láser"], a: 1, d: 2, e: "La luz viaja más rápido en aire que en vidrio." },
      { q: "¿Qué banda nueva (FR3) se estudia para 6G?", o: ["7–24 GHz", "88–108 MHz", "Solo 2,4 GHz", "3–30 kHz"], a: 0, d: 2, e: "Un compromiso entre la cobertura de las bandas medias y la capacidad de las milimétricas." },
      { q: "¿Qué longitud de onda tiene una señal de 300 GHz?", o: ["1 mm", "1 cm", "1 m", "0,1 mm"], a: 0, d: 3, e: "λ = 3×10⁸ / 3×10¹¹ = 10⁻³ m." },
    ],
  },
  {
    id: "m37", fase: 5, icono: "🖧", titulo: "Routers y switches: configuración estilo Cisco IOS",
    resumen: "La línea de comandos de los equipos de red: modos, interfaces, rutas estáticas, OSPF, VLAN, DHCP, ACL y verificación.",
    lab: "cli",
    teoria: `
<p>Los routers y switches empresariales se configuran casi siempre por <b>línea de comandos</b> (CLI), por consola, SSH o Telnet. La sintaxis de Cisco IOS es la más extendida y la que piden la certificación CCNA y simuladores como Packet Tracer o GNS3; otros fabricantes usan comandos muy parecidos.</p>
<p><b>Modos de la CLI</b> (el indicador te dice dónde estás):</p>
<table class="t"><tr><th>Modo</th><th>Indicador</th><th>Cómo se entra</th></tr>
<tr><td>EXEC de usuario</td><td><code>R1&gt;</code></td><td>al conectarse (solo consultar)</td></tr>
<tr><td>EXEC privilegiado</td><td><code>R1#</code></td><td><code>enable</code></td></tr>
<tr><td>Configuración global</td><td><code>R1(config)#</code></td><td><code>configure terminal</code></td></tr>
<tr><td>Interfaz</td><td><code>R1(config-if)#</code></td><td><code>interface g0/0</code></td></tr>
<tr><td>Protocolo de enrutamiento</td><td><code>R1(config-router)#</code></td><td><code>router ospf 1</code></td></tr></table>
<p><code>exit</code> sube un nivel y <code>end</code> vuelve directo al modo privilegiado. Los comandos se pueden abreviar mientras no sean ambiguos (<code>conf t</code>, <code>int g0/0</code>, <code>sh ip int br</code>) y <code>?</code> muestra la ayuda.</p>
<p><b>Interfaces.</b> En un router las interfaces vienen <b>apagadas</b>: hay que darles IP y encenderlas con <code>ip address 192.168.1.1 255.255.255.0</code> y <code>no shutdown</code>. <code>show ip interface brief</code> resume el estado: <i>up/up</i> es que funciona; <i>administratively down</i> es que falta el <code>no shutdown</code>.</p>
<p><b>Rutas estáticas.</b> <code>ip route 192.168.2.0 255.255.255.0 10.0.12.2</code>: «para llegar a esa red, envía al vecino 10.0.12.2». La <b>ruta por defecto</b> es <code>ip route 0.0.0.0 0.0.0.0 &lt;salto&gt;</code>. Recuerda que la comunicación es de ida y vuelta: el otro router también necesita la ruta de regreso.</p>
<p><b>OSPF de área única.</b> <code>router ospf 1</code> y luego <code>network 10.0.12.0 0.0.0.3 area 0</code> por cada red. OSPF usa <b>máscaras comodín</b> (wildcard): 255.255.255.255 menos la máscara. Los vecinos se ven con <code>show ip ospf neighbor</code> y las rutas aprendidas aparecen con la letra <b>O</b> en <code>show ip route</code>.</p>
<p><b>Switches y VLAN.</b> <code>vlan 10</code> crea la VLAN; un puerto de acceso se asigna con <code>switchport mode access</code> y <code>switchport access vlan 10</code>; el enlace entre switches o hacia el router lleva varias VLAN etiquetadas con <code>switchport mode trunk</code> (802.1Q). El router enruta entre VLAN con subinterfaces (<i>router-on-a-stick</i>): <code>interface g0/0.10</code>, <code>encapsulation dot1Q 10</code> y su IP.</p>
<p><b>Servicios habituales.</b> DHCP (<code>ip dhcp pool LAN</code>, <code>network</code>, <code>default-router</code>, <code>dns-server</code>), NAT/PAT hacia Internet (<code>ip nat inside source list 1 interface g0/1 overload</code>), listas de acceso (<code>access-list 10 permit 192.168.1.0 0.0.0.255</code>; al final hay un <i>deny</i> implícito) y acceso seguro por SSH en lugar de Telnet.</p>
<p><b>Guardar.</b> Lo que configuras vive en la <i>running-config</i> (RAM). Si no haces <code>copy running-config startup-config</code> (o <code>write memory</code>), se pierde al reiniciar.</p>`,
    formulas: [["Máscara comodín (wildcard)", "wildcard = 255.255.255.255 − máscara &nbsp;(/24 → 0.0.0.255)"], ["Coste OSPF", "coste = ancho de banda de referencia / ancho de banda del enlace &nbsp;(100 Mbit/s por defecto)"], ["Distancia administrativa", "conectada 0 · estática 1 · eBGP 20 · OSPF 110 · RIP 120 (gana la menor)"]],
    ejemplo: `<p><b>Dar servicio a la LAN de R1 y llegar a la LAN de R2:</b></p>
<pre>R1&gt; enable
R1# configure terminal
R1(config)# interface g0/0
R1(config-if)# ip address 192.168.1.1 255.255.255.0
R1(config-if)# no shutdown
R1(config-if)# interface s0/0/0
R1(config-if)# ip address 10.0.12.1 255.255.255.252
R1(config-if)# no shutdown
R1(config-if)# exit
R1(config)# ip route 192.168.2.0 255.255.255.0 10.0.12.2
R1(config)# end
R1# copy running-config startup-config</pre>
<p>Con <code>show ip route</code> verás la LAN como <b>C</b> (conectada) y la remota como <b>S</b> (estática). En R2 falta la ruta de vuelta hacia 192.168.1.0/24.</p>`,
    error: "Olvidar el «no shutdown» (la interfaz queda administratively down) o configurar la ruta solo en un sentido: el ping sale, pero la respuesta no encuentra el camino de vuelta.",
    quiz: [
      { q: "¿Qué indicador muestra el modo de configuración global?", o: ["R1>", "R1#", "R1(config)#", "R1(config-if)#"], a: 2, d: 1, e: "Se entra con configure terminal desde el modo privilegiado." },
      { q: "Una interfaz aparece como «administratively down». ¿Qué falta?", o: ["La dirección IP", "El comando no shutdown", "Una ruta estática", "Guardar la configuración"], a: 1, d: 1, e: "Las interfaces de un router vienen apagadas hasta que se ejecuta no shutdown." },
      { q: "¿Qué comando guarda la configuración para que sobreviva a un reinicio?", o: ["show running-config", "copy running-config startup-config", "reload", "end"], a: 1, d: 1, e: "Copia la configuración de la RAM (running) a la NVRAM (startup). write memory hace lo mismo." },
      { q: "La máscara comodín de una red /26 es…", o: ["0.0.0.63", "255.255.255.192", "0.0.0.64", "0.0.0.255"], a: 0, d: 2, e: "255.255.255.255 − 255.255.255.192 = 0.0.0.63." },
      { q: "¿Qué ruta envía por 10.0.0.1 todo lo que no tenga una ruta más específica?", o: ["ip route 0.0.0.0 0.0.0.0 10.0.0.1", "ip route 10.0.0.1 255.255.255.255", "ip default 10.0.0.1", "network 0.0.0.0 area 0"], a: 0, d: 2, e: "La ruta por defecto es la de prefijo /0: coincide con cualquier destino." },
      { q: "En show ip route, las rutas aprendidas por OSPF aparecen con la letra…", o: ["O", "S", "C", "R"], a: 0, d: 2, e: "C = conectada, S = estática, O = OSPF, R = RIP, B = BGP." },
      { q: "Un router conoce 10.1.0.0/16 por OSPF y 10.1.0.0/16 por una ruta estática. ¿Cuál instala?", o: ["La estática (distancia administrativa 1)", "La de OSPF (110)", "Las dos, alternando", "La de menor coste OSPF"], a: 0, d: 3, e: "Para el mismo prefijo gana la menor distancia administrativa." },
      { q: "Para que un router enrute entre las VLAN 10 y 20 por un solo cable al switch se usa…", o: ["Subinterfaces con encapsulation dot1Q y un puerto troncal en el switch", "Dos puertos de acceso en la VLAN 1", "Una ruta por defecto", "Spanning Tree"], a: 0, d: 3, e: "Router-on-a-stick: una subinterfaz por VLAN y el enlace del switch en modo trunk 802.1Q." },
      { q: "La ACL «access-list 10 permit 192.168.1.0 0.0.0.255» aplicada a una interfaz, ¿qué hace con el tráfico de 172.16.5.9?", o: ["Lo bloquea por el deny implícito final", "Lo permite", "Lo redirige", "Depende de OSPF"], a: 0, d: 4, e: "Toda ACL termina en un deny any implícito: lo que no coincide con ninguna línea se descarta." },
    ],
  },
];
