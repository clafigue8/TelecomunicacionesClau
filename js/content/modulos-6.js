// Fase 7 · Redes empresariales (temario CCNA 200-301 v2.0), parte 2:
// DHCP, DNS y NAT; ACL, AAA y acceso seguro; VPN IPsec y seguridad de capa 2;
// virtualización, inalámbricas y clientes; IA y operación de la red.
export const MODULOS_6 = [
  {
    id: "m44", fase: 7, icono: "🏷️", titulo: "DHCPv4, DNS y NAT/PAT",
    resumen: "DHCP como servidor, cliente y relay en IOS; registros DNS A, AAAA, CNAME, MX, NS y PTR; NAT estática, dinámica y PAT.",
    lab: "switch",
    teoria: `
<p><b>DHCPv4</b> entrega a cada host su IP, máscara, puerta de enlace y DNS. El intercambio se llama <b>DORA</b>: <i>Discover</i> (el cliente pregunta por difusión), <i>Offer</i>, <i>Request</i> y <i>Ack</i>. El servidor escucha en UDP 67 y el cliente en UDP 68.</p>
<pre>R1(config)# ip dhcp excluded-address 192.168.10.1 192.168.10.10
R1(config)# ip dhcp pool VENTAS
R1(dhcp-config)# network 192.168.10.0 255.255.255.0
R1(dhcp-config)# default-router 192.168.10.1
R1(dhcp-config)# dns-server 8.8.8.8
R1# show ip dhcp binding</pre>
<p><b>Relay</b> (<i>DHCP relay agent</i>). El Discover es una difusión y los routers no la reenvían. Si el servidor está en otra subred, en la interfaz (o SVI) que da a los clientes se pone <code>ip helper-address 10.0.0.5</code>: el router convierte la difusión en un unicast hacia el servidor. Un router también puede ser <b>cliente</b> con <code>ip address dhcp</code>, típico en la interfaz hacia el proveedor.</p>
<p>Si un PC termina con una dirección <b>169.254.x.x</b> (APIPA), no recibió respuesta de ningún servidor DHCP.</p>
<p><b>DNS</b> traduce nombres a direcciones. Los registros que pide el examen:</p>
<table class="t"><tr><th>Registro</th><th>Qué guarda</th></tr>
<tr><td>A</td><td>nombre → IPv4</td></tr>
<tr><td>AAAA</td><td>nombre → IPv6</td></tr>
<tr><td>CNAME</td><td>un alias que apunta a otro nombre</td></tr>
<tr><td>MX</td><td>el servidor de correo del dominio (con prioridad)</td></tr>
<tr><td>NS</td><td>los servidores autoritativos del dominio</td></tr>
<tr><td>PTR</td><td>búsqueda inversa: IP → nombre</td></tr></table>
<p>DNS usa UDP 53 para las consultas normales y TCP 53 para respuestas grandes y transferencias de zona.</p>
<p><b>NAT</b> cambia direcciones privadas por públicas al salir a Internet. Los cuatro nombres de Cisco: <b>inside local</b> (la IP privada del host interno), <b>inside global</b> (la IP pública con la que se ve ese host), <b>outside global</b> (la IP real del servidor externo) y <b>outside local</b> (cómo ven los de dentro a ese servidor, casi siempre igual a la outside global).</p>
<ul><li><b>Estática</b>: una privada fija con una pública fija, para publicar un servidor: <code>ip nat inside source static 192.168.1.10 203.0.113.10</code></li>
<li><b>Dinámica</b>: un grupo (<i>pool</i>) de públicas que se reparten según se piden.</li>
<li><b>PAT</b> (<i>overload</i>): muchas privadas comparten una pública y se distinguen por el puerto. Es lo que hace el router de casa.</li></ul>
<pre>R1(config)# access-list 1 permit 192.168.0.0 0.0.255.255
R1(config)# ip nat inside source list 1 interface g0/1 overload
R1(config)# interface g0/0
R1(config-if)# ip nat inside
R1(config)# interface g0/1
R1(config-if)# ip nat outside
R1# show ip nat translations</pre>`,
    formulas: [["Secuencia DHCP (DORA)", "Discover → Offer → Request → Ack · servidor UDP 67, cliente UDP 68"], ["Capacidad de PAT", "≈ 65 000 puertos por protocolo y por IP pública"], ["Hosts útiles de un pool", "hosts = 2^(32 − prefijo) − 2 − direcciones excluidas"]],
    ejemplo: `<p><b>Los PC de la VLAN 20 no reciben IP.</b> El pool existe en el servidor 10.0.0.5, que está en otra subred.</p>
<p>El Discover de los PC es una difusión y muere en la SVI de la VLAN 20. Falta el relay:</p>
<pre>SW1(config)# interface vlan 20
SW1(config-if)# ip helper-address 10.0.0.5</pre>
<p>Con eso el switch reenvía la petición como unicast, el servidor ve en el campo <i>giaddr</i> la IP de la SVI y entrega una dirección del pool de esa subred.</p>`,
    error: "Configurar bien la regla de NAT y olvidar marcar las interfaces con ip nat inside e ip nat outside: no aparece ninguna traducción y nadie sale a Internet.",
    quiz: [
      { q: "¿En qué orden ocurre el intercambio DHCP?", o: ["Discover, Offer, Request, Ack", "Request, Offer, Discover, Ack", "Offer, Discover, Ack, Request", "Discover, Request, Offer, Ack"], a: 0, d: 1, e: "DORA." },
      { q: "¿Qué registro DNS indica el servidor de correo de un dominio?", o: ["MX", "A", "PTR", "CNAME"], a: 0, d: 1, e: "Mail eXchanger, con una prioridad para elegir entre varios." },
      { q: "Un PC tiene la IP 169.254.33.7. ¿Qué pasó?", o: ["No recibió respuesta de ningún servidor DHCP", "El DNS falló", "Tiene una IP pública", "La puerta de enlace está mal"], a: 0, d: 1, e: "Es una dirección APIPA que el sistema se pone solo cuando DHCP no responde." },
      { q: "¿Qué comando evita que el pool reparta las primeras 10 direcciones?", o: ["ip dhcp excluded-address 192.168.10.1 192.168.10.10", "no network 192.168.10.1", "ip dhcp pool exclude 10", "default-router 192.168.10.10"], a: 0, d: 2, e: "Se configura en modo global, fuera del pool." },
      { q: "¿Qué registro DNS se usa en una búsqueda inversa (de IP a nombre)?", o: ["PTR", "AAAA", "NS", "MX"], a: 0, d: 2, e: "Los PTR viven en las zonas in-addr.arpa (IPv4) e ip6.arpa (IPv6)." },
      { q: "¿Qué palabra convierte una NAT dinámica en PAT?", o: ["overload", "static", "pool", "extendable"], a: 0, d: 2, e: "overload permite que muchas IP internas compartan una pública usando puertos distintos." },
      { q: "En la terminología NAT de Cisco, la IP privada de un PC de la LAN es la…", o: ["Inside local", "Inside global", "Outside local", "Outside global"], a: 0, d: 3, e: "Inside = el host es nuestro; local = la dirección como se ve dentro." },
      { q: "La regla de PAT está bien, pero show ip nat translations sale vacío. ¿Qué revisas primero?", o: ["Que las interfaces tengan ip nat inside e ip nat outside", "El registro MX", "La prioridad HSRP", "Que la ACL tenga deny any"], a: 0, d: 3, e: "Sin marcar las interfaces, el router no sabe qué tráfico traducir." },
      { q: "Los PC de una VLAN no reciben IP y el servidor DHCP está en otra subred con su pool creado. ¿Qué falta?", o: ["ip helper-address con la IP del servidor en la interfaz de esa VLAN", "Un registro PTR", "ip nat outside en la SVI", "Una ruta de host al PC"], a: 0, d: 4, e: "Las difusiones no cruzan routers: el relay las convierte en unicast hacia el servidor." },
    ],
  },
  {
    id: "m45", fase: 7, icono: "🔐", titulo: "ACL, AAA y acceso seguro (SSH, SCP, SFTP)",
    resumen: "ACL estándar y extendidas, numeradas y con nombre; usuarios locales, AAA con TACACS+ y RADIUS; SSH y copias seguras con SCP y SFTP.",
    lab: "switch",
    teoria: `
<p>Una <b>ACL</b> (<i>access control list</i>) es una lista ordenada de reglas <code>permit</code> y <code>deny</code>. El router la lee de arriba abajo, aplica la <b>primera</b> que coincide y deja de leer. Al final siempre hay un <b>deny any implícito</b>: lo que no coincide con nada se descarta.</p>
<table class="t"><tr><th>Tipo</th><th>Mira</th><th>Números</th><th>Dónde se pone</th></tr>
<tr><td>Estándar</td><td>solo la IP de origen</td><td>1–99 y 1300–1999</td><td>cerca del destino</td></tr>
<tr><td>Extendida</td><td>origen, destino, protocolo y puertos</td><td>100–199 y 2000–2699</td><td>cerca del origen</td></tr></table>
<p>Las dos pueden ser <b>con nombre</b> (<i>named</i>), que se leen mejor y permiten borrar o insertar líneas por número de secuencia. Se aplica una ACL por interfaz, por sentido (<code>in</code> u <code>out</code>) y por protocolo.</p>
<pre>R1(config)# ip access-list extended BLOQUEA-TELNET
R1(config-ext-nacl)# deny tcp 192.168.1.0 0.0.0.255 host 10.0.0.5 eq 23
R1(config-ext-nacl)# permit ip any any
R1(config)# interface g0/0
R1(config-if)# ip access-group BLOQUEA-TELNET in</pre>
<p>La <b>máscara comodín</b> marca con 0 los bits que deben coincidir: <code>0.0.0.255</code> = cualquier valor en el último octeto. <code>host 10.0.0.5</code> equivale a <code>10.0.0.5 0.0.0.0</code> y <code>any</code> a <code>0.0.0.0 255.255.255.255</code>. Para limitar quién entra por SSH a las líneas vty se usa <code>access-class</code>, no <code>access-group</code>.</p>
<p><b>Usuarios locales y AAA.</b> AAA son tres preguntas: <b>autenticación</b> (¿quién eres?), <b>autorización</b> (¿qué puedes hacer?) y <b>registro</b> (<i>accounting</i>: ¿qué hiciste?). Lo mínimo es un usuario local (<code>username admin secret ...</code> y <code>login local</code> en las líneas). En una red grande se usa un servidor central:</p>
<table class="t"><tr><th></th><th>TACACS+</th><th>RADIUS</th></tr>
<tr><td>Transporte</td><td>TCP 49</td><td>UDP 1812/1813</td></tr>
<tr><td>Cifra</td><td>todo el paquete</td><td>solo la contraseña</td></tr>
<tr><td>AAA</td><td>separa las tres funciones</td><td>junta autenticación y autorización</td></tr>
<tr><td>Uso típico</td><td>administrar equipos (control por comando)</td><td>acceso de usuarios a la red (802.1X, Wi-Fi, VPN)</td></tr></table>
<p><b>SSH en lugar de Telnet.</b> Telnet viaja en texto plano. Para SSH hacen falta nombre de equipo, nombre de dominio, claves RSA, un usuario y permitir solo SSH en las vty:</p>
<pre>R1(config)# hostname R1
R1(config)# ip domain-name empresa.hn
R1(config)# crypto key generate rsa modulus 2048
R1(config)# ip ssh version 2
R1(config)# username admin secret Cl4ve-Segura
R1(config)# line vty 0 4
R1(config-line)# transport input ssh
R1(config-line)# login local</pre>
<p><b>Copias seguras.</b> <b>SCP</b> y <b>SFTP</b> copian archivos (imágenes de IOS, respaldos de configuración) dentro de SSH, por el puerto TCP 22, en lugar de TFTP o FTP, que van sin cifrar. En IOS el router puede ser servidor SCP con <code>ip scp server enable</code>.</p>`,
    formulas: [["Máscara comodín", "wildcard = 255.255.255.255 − máscara  (/20 → 0.0.15.255)"], ["Lectura de una ACL", "de arriba abajo · gana la primera coincidencia · deny any implícito al final"], ["Ubicación", "estándar cerca del destino · extendida cerca del origen"]],
    ejemplo: `<p><b>Que solo la red de TI (192.168.99.0/24) pueda entrar por SSH al router.</b></p>
<pre>R1(config)# access-list 5 permit 192.168.99.0 0.0.0.255
R1(config)# line vty 0 4
R1(config-line)# access-class 5 in
R1(config-line)# transport input ssh</pre>
<p>Cualquier otra IP choca con el deny implícito. Con <code>show access-lists</code> verás cuántas coincidencias lleva cada línea, útil para saber si la regla de verdad se está usando.</p>`,
    error: "Escribir una ACL solo con deny y aplicarla: el deny any implícito bloquea también todo lo demás. Casi siempre hace falta una última línea permit.",
    quiz: [
      { q: "¿Qué campo revisa una ACL estándar?", o: ["Solo la IP de origen", "Origen y destino", "Puertos TCP y UDP", "La dirección MAC"], a: 0, d: 1, e: "Por eso se coloca cerca del destino, para no bloquear de más." },
      { q: "¿Qué pasa con un paquete que no coincide con ninguna línea de una ACL aplicada?", o: ["Se descarta por el deny any implícito", "Se permite", "Se envía al log y pasa", "Se reenvía a la ruta por defecto"], a: 0, d: 1, e: "Toda ACL termina en un deny any invisible." },
      { q: "¿Dónde se coloca normalmente una ACL extendida?", o: ["Cerca del origen del tráfico", "Cerca del destino", "En la interfaz de loopback", "En todas las interfaces"], a: 0, d: 2, e: "Así el tráfico no deseado se descarta antes de recorrer la red." },
      { q: "¿Qué rango numera las ACL IPv4 estándar?", o: ["1–99 y 1300–1999", "100–199 y 2000–2699", "1–199", "200–299"], a: 0, d: 2, e: "Las extendidas usan 100–199 y 2000–2699." },
      { q: "SCP y SFTP son seguros porque…", o: ["Viajan dentro de SSH (TCP 22)", "Usan UDP 69", "Usan Telnet cifrado", "Funcionan solo en IPv6"], a: 0, d: 2, e: "TFTP (UDP 69) y FTP van en claro; SCP y SFTP usan el canal cifrado de SSH." },
      { q: "¿Qué protocolo AAA usa TCP 49 y cifra el paquete completo?", o: ["TACACS+", "RADIUS", "LDAP", "Kerberos"], a: 0, d: 3, e: "RADIUS usa UDP 1812/1813 y solo cifra la contraseña." },
      { q: "¿Qué línea bloquea el Telnet de la red 192.168.1.0/24 hacia el servidor 10.0.0.5?", o: ["deny tcp 192.168.1.0 0.0.0.255 host 10.0.0.5 eq 23", "deny ip 192.168.1.0 0.0.0.255 any", "deny udp 192.168.1.0 0.0.0.255 host 10.0.0.5 eq 23", "deny tcp host 10.0.0.5 192.168.1.0 0.0.0.255 eq 22"], a: 0, d: 3, e: "Telnet es TCP 23; el origen va primero y el destino después." },
      { q: "Al ejecutar crypto key generate rsa, el router pide un nombre de dominio. ¿Qué falta?", o: ["ip domain-name", "ip ssh version 2", "transport input ssh", "enable secret"], a: 0, d: 3, e: "La clave RSA se nombra con hostname + dominio, así que ambos deben existir." },
      { q: "¿Qué máscara comodín corresponde a la red 172.16.0.0/20?", o: ["0.0.15.255", "0.0.31.255", "255.255.240.0", "0.0.7.255"], a: 0, d: 4, e: "/20 = 255.255.240.0; 255.255.255.255 − 255.255.240.0 = 0.0.15.255." },
    ],
  },
  {
    id: "m46", fase: 7, icono: "🛡️", titulo: "VPN IPsec y seguridad de capa 2",
    resumen: "VPN de sitio a sitio y de acceso remoto, ESP y AH, modo túnel y transporte; port security, DHCP snooping, DAI, storm control y RA guard.",
    lab: "switch",
    teoria: `
<p>Una <b>VPN</b> crea un túnel cifrado sobre Internet. Hay dos usos: <b>de sitio a sitio</b> (<i>site-to-site</i>), que une dos oficinas entre routers o firewalls sin que los usuarios hagan nada, y de <b>acceso remoto</b> (<i>remote access</i>), donde cada usuario se conecta con un cliente VPN (IPsec o TLS) desde su casa.</p>
<p><b>IPsec</b> es un conjunto de protocolos:</p>
<ul><li><b>IKE</b> negocia las claves y los algoritmos (UDP 500; con NAT en medio, <b>NAT-T</b> en UDP 4500).</li>
<li><b>ESP</b> (protocolo IP 50) cifra y además comprueba integridad y origen. Es el que se usa casi siempre.</li>
<li><b>AH</b> (protocolo IP 51) solo comprueba integridad y origen; no cifra y no atraviesa NAT.</li></ul>
<table class="t"><tr><th>Modo</th><th>Qué protege</th><th>Uso</th></tr>
<tr><td>Túnel (tunnel)</td><td>todo el paquete original, al que pone una cabecera IP nueva</td><td>sitio a sitio entre gateways</td></tr>
<tr><td>Transporte (transport)</td><td>solo los datos; conserva la cabecera IP original</td><td>de equipo a equipo, o con GRE encima</td></tr></table>
<p><b>Seguridad de capa 2.</b> Muchos ataques empiezan dentro: alguien conecta un equipo a un puerto libre de la oficina. El switch tiene defensas:</p>
<ul><li><b>Port security</b>: limita cuántas MAC puede haber en un puerto (por defecto 1). Con <code>sticky</code> aprende la MAC y la guarda en la configuración. Si se viola, el modo <b>shutdown</b> (por defecto) pone el puerto en err-disabled; <b>restrict</b> descarta, cuenta y avisa por log; <b>protect</b> descarta sin avisar.</li>
<li><b>DHCP snooping</b>: solo los puertos marcados como <b>confiables</b> (<i>trusted</i>, hacia el servidor DHCP legítimo) pueden enviar Offer y Ack. Así un servidor DHCP falso no reparte direcciones. Además arma una tabla de qué IP tiene cada MAC en cada puerto.</li>
<li><b>DAI</b> (<i>Dynamic ARP Inspection</i>): revisa cada ARP contra esa tabla de DHCP snooping y descarta los falsos (envenenamiento ARP, ataque de intermediario).</li>
<li><b>Storm control</b>: si la difusión, el multicast o el unicast desconocido pasan de un porcentaje del ancho de banda, los descarta o apaga el puerto.</li>
<li><b>RA guard</b>: en IPv6, bloquea los Router Advertisement que lleguen por puertos de usuarios, para que nadie se haga pasar por router.</li></ul>
<pre>SW1(config)# ip dhcp snooping
SW1(config)# ip dhcp snooping vlan 10
SW1(config)# ip arp inspection vlan 10
SW1(config)# interface g0/24
SW1(config-if)# ip dhcp snooping trust
SW1(config-if)# ip arp inspection trust
SW1(config)# interface g0/3
SW1(config-if)# switchport port-security
SW1(config-if)# switchport port-security mac-address sticky
SW1(config-if)# storm-control broadcast level 5</pre>`,
    formulas: [["Protocolos de IPsec", "IKE UDP 500 (NAT-T UDP 4500) · ESP = protocolo IP 50 · AH = protocolo IP 51"], ["Port security por defecto", "máximo 1 MAC · violación = shutdown (err-disabled)"], ["Umbral de storm control", "descarta si el tráfico > nivel % del ancho de banda del puerto en 1 s"]],
    ejemplo: `<p><b>Un puerto del área de recepción pasó a err-disabled.</b></p>
<pre>SW1# show port-security interface g0/3
Port Status         : Secure-shutdown
Violation Mode      : Shutdown
Maximum MAC Addresses : 1
Last Source Address : 3c22.fb11.0a9e</pre>
<p>Alguien conectó un segundo equipo (o un switch pequeño). Tras revisar, se reactiva con <code>shutdown</code> y <code>no shutdown</code> en la interfaz, o se configura <code>errdisable recovery cause psecure-violation</code> para que vuelva solo después de un tiempo.</p>`,
    error: "Activar DHCP snooping y olvidar marcar como trusted el puerto hacia el servidor DHCP real (o el troncal hacia el switch donde está): ningún cliente vuelve a recibir IP.",
    quiz: [
      { q: "Un empleado se conecta desde su casa a la red de la empresa con un cliente instalado en su laptop. Es una VPN…", o: ["De acceso remoto", "De sitio a sitio", "MPLS", "De capa 2"], a: 0, d: 1, e: "La de sitio a sitio une redes enteras entre gateways, sin cliente en los usuarios." },
      { q: "¿Qué protocolo de IPsec cifra los datos?", o: ["ESP", "AH", "IKE", "GRE"], a: 0, d: 2, e: "AH solo da integridad y autenticación; ESP además cifra." },
      { q: "¿Qué modo de IPsec encapsula el paquete original completo con una cabecera nueva?", o: ["Túnel", "Transporte", "Agresivo", "Principal"], a: 0, d: 2, e: "Es el modo habitual entre gateways de sitio a sitio." },
      { q: "¿Qué hace port security con una violación si no se cambió el modo?", o: ["Pone el puerto en err-disabled (shutdown)", "Descarta sin avisar", "Solo envía un log", "Nada"], a: 0, d: 2, e: "El modo por defecto es shutdown." },
      { q: "Con DHCP snooping, ¿qué puertos se marcan como trusted?", o: ["Los que van hacia el servidor DHCP legítimo", "Todos los de usuarios", "Ninguno", "Los de los teléfonos IP"], a: 0, d: 2, e: "En los untrusted se descartan los mensajes de servidor (Offer, Ack)." },
      { q: "¿Contra qué tabla compara DAI los mensajes ARP?", o: ["La tabla de asignaciones de DHCP snooping", "La tabla de rutas", "La tabla CAM de STP", "La tabla NAT"], a: 0, d: 3, e: "Si la pareja IP-MAC no coincide con lo que entregó DHCP, el ARP se descarta." },
      { q: "¿Qué protege RA guard?", o: ["Que nadie anuncie un router IPv6 falso desde un puerto de usuario", "Que no haya bucles de STP", "Que el DHCP de IPv4 sea legítimo", "Que el puerto no pase a err-disabled"], a: 0, d: 3, e: "Bloquea los Router Advertisement que llegan por puertos de host." },
      { q: "¿Qué puertos usa IKE con y sin un NAT en el camino?", o: ["UDP 4500 con NAT y UDP 500 sin NAT", "TCP 443 y TCP 22", "UDP 1812 y 1813", "Protocolo IP 50 y 51"], a: 0, d: 3, e: "NAT-T encapsula ESP en UDP 4500 para atravesar el NAT." },
      { q: "¿En qué se diferencian los modos restrict y protect de port security?", o: ["Los dos descartan, pero restrict además cuenta la violación y avisa por log", "Restrict apaga el puerto y protect no", "Protect avisa y restrict no", "Son iguales"], a: 0, d: 4, e: "Protect descarta en silencio; restrict deja rastro; shutdown apaga el puerto." },
    ],
  },
  {
    id: "m47", fase: 7, icono: "☁️", titulo: "Virtualización, Wi-Fi empresarial y clientes",
    resumen: "Hipervisores, máquinas virtuales y contenedores; bandas, canales, RF y seguridad Wi-Fi; AP con controlador; diagnóstico en Windows, macOS y Linux.",
    lab: "enlace",
    teoria: `
<p><b>Virtualización.</b> Un <b>hipervisor</b> reparte un servidor físico entre varias <b>máquinas virtuales</b> (VM), cada una con su propio sistema operativo.</p>
<ul><li><b>Tipo 1</b> (<i>bare metal</i>): se instala directo sobre el hardware (VMware ESXi, Microsoft Hyper-V, KVM). Es el de los centros de datos.</li>
<li><b>Tipo 2</b> (<i>hosted</i>): corre como una aplicación sobre otro sistema (VirtualBox, VMware Workstation). Es el de la laptop.</li>
<li><b>Contenedores</b> (Docker, Kubernetes): comparten el núcleo del sistema anfitrión y solo empaquetan la aplicación y sus librerías. Arrancan en segundos y pesan mucho menos que una VM.</li></ul>
<p>Las VM se conectan a un <b>switch virtual</b> dentro del servidor, que a su vez sale por un troncal hacia el switch físico.</p>
<p><b>Bandas y canales Wi-Fi.</b></p>
<table class="t"><tr><th>Banda</th><th>Características</th></tr>
<tr><td>2,4 GHz</td><td>más alcance, pocos canales; en América solo 1, 6 y 11 no se solapan; mucha interferencia (Bluetooth, microondas)</td></tr>
<tr><td>5 GHz</td><td>muchos más canales, menos alcance; algunos son <b>DFS</b> y deben ceder si detectan un radar</td></tr>
<tr><td>6 GHz</td><td>Wi-Fi 6E y 7; canales anchos y limpios, el menor alcance</td></tr></table>
<p><b>RF.</b> La potencia recibida (<b>RSSI</b>) se mide en dBm: −55 es muy buena, −67 es lo mínimo para voz, −80 es débil. La <b>SNR</b> es la señal menos el ruido en dB (−65 dBm con ruido de −90 dBm da 25 dB). La interferencia <b>cocanal</b> pasa cuando AP cercanos usan el mismo canal y se turnan el aire; la de <b>canal adyacente</b>, cuando usan canales que se solapan. Canales más anchos (40, 80, 160 MHz) dan más velocidad pero dejan menos canales libres.</p>
<p><b>Seguridad.</b> WEP y WPA (TKIP) ya no se usan. <b>WPA2</b> usa AES-CCMP; <b>WPA3</b> cambia la clave compartida por <b>SAE</b>, que resiste ataques de diccionario. En modo <b>Personal</b> todos usan la misma clave; en modo <b>Enterprise</b> cada usuario se autentica con <b>802.1X</b> contra un servidor RADIUS.</p>
<p><b>Arquitecturas de AP.</b> Un AP <b>autónomo</b> se configura uno por uno. Los AP <b>ligeros</b> (<i>lightweight</i>) los maneja un controlador (<b>WLC</b>) mediante <b>CAPWAP</b> (UDP 5246 control, 5247 datos). También hay AP <b>gestionados desde la nube</b>, configurados por un panel web.</p>
<p><b>Diagnóstico del cliente</b> (<i>client connectivity</i>). Primero confirma IP, máscara, puerta de enlace y DNS, y luego prueba con ping a la puerta de enlace y a un nombre.</p>
<table class="t"><tr><th>Sistema</th><th>Comandos</th></tr>
<tr><td>Windows</td><td><code>ipconfig /all</code>, <code>ipconfig /release</code> y <code>/renew</code>, <code>netsh wlan show interfaces</code>, <code>nslookup</code></td></tr>
<tr><td>macOS</td><td><code>ifconfig</code>, <code>ipconfig getifaddr en0</code>, <code>networksetup -getinfo Wi-Fi</code>, <code>netstat -rn</code></td></tr>
<tr><td>Linux</td><td><code>ip addr</code>, <code>ip route</code>, <code>nmcli dev wifi</code>, <code>resolvectl status</code></td></tr></table>`,
    formulas: [["SNR en Wi-Fi", "SNR (dB) = RSSI (dBm) − ruido (dBm)  (−65 − (−90) = 25 dB)"], ["Canales sin solape en 2,4 GHz", "1, 6 y 11 (separación de 25 MHz con canales de 20 MHz)"], ["Puertos de CAPWAP", "UDP 5246 control · UDP 5247 datos"]],
    ejemplo: `<p><b>Una laptop con Windows dice «Conectado, sin Internet».</b></p>
<pre>C:\\&gt; ipconfig
   Dirección IPv4. . . . : 169.254.12.40
   Puerta de enlace . . . :</pre>
<p>Tiene una dirección APIPA: el Wi-Fi está asociado, pero no llegó respuesta de DHCP. Se revisa si la SSID cae en la VLAN correcta, si el pool está lleno o si falta el <code>ip helper-address</code>. Si en cambio tuviera IP correcta y no abriera páginas, se probaría <code>ping 8.8.8.8</code> (ruta) y <code>nslookup</code> (DNS) por separado.</p>`,
    error: "Poner los AP vecinos de 2,4 GHz en canales como 1, 3 y 5 pensando que así se reparten: se solapan y se estorban más que si compartieran el mismo canal. Solo 1, 6 y 11 no se pisan.",
    quiz: [
      { q: "¿Qué tipo de hipervisor se instala directo sobre el hardware?", o: ["Tipo 1 (bare metal)", "Tipo 2 (hosted)", "Un contenedor", "Un switch virtual"], a: 0, d: 1, e: "ESXi, Hyper-V y KVM son de tipo 1; VirtualBox es de tipo 2." },
      { q: "¿Qué canales de 2,4 GHz no se solapan en América?", o: ["1, 6 y 11", "1, 2 y 3", "1, 7 y 13", "36, 40 y 44"], a: 0, d: 1, e: "Con canales de 20 MHz separados 5 MHz, solo esos tres quedan sin pisarse." },
      { q: "¿Qué comando de Windows muestra IP, puerta de enlace y DNS de todas las interfaces?", o: ["ipconfig /all", "netstat -rn", "ip addr", "ifconfig -a"], a: 0, d: 1, e: "ip addr es de Linux; ifconfig, de macOS y Linux antiguos." },
      { q: "¿En qué se diferencia un contenedor de una máquina virtual?", o: ["El contenedor comparte el núcleo del sistema anfitrión", "El contenedor trae su propio sistema operativo completo", "El contenedor necesita un hipervisor de tipo 1", "No hay diferencia"], a: 0, d: 2, e: "Por eso es más liviano y arranca más rápido." },
      { q: "En Wi-Fi Enterprise, ¿cómo se autentica cada usuario?", o: ["Con 802.1X contra un servidor RADIUS", "Con la misma clave compartida", "Con la MAC del equipo", "Con el canal elegido"], a: 0, d: 2, e: "En modo Personal todos comparten una clave (PSK o SAE)." },
      { q: "Señal de −65 dBm y ruido de −90 dBm. ¿Cuál es la SNR?", o: ["25 dB", "155 dB", "−25 dB", "1,38 dB"], a: 0, d: 2, e: "Se restan los dBm: −65 − (−90) = 25 dB." },
      { q: "¿Qué protocolo usan los AP ligeros para hablar con el controlador WLC?", o: ["CAPWAP", "LACP", "CDP", "SNMP"], a: 0, d: 3, e: "CAPWAP usa UDP 5246 para control y 5247 para los datos de los clientes." },
      { q: "¿Qué cambia WPA3-Personal respecto a WPA2-Personal?", o: ["Usa SAE en lugar de la clave PSK, más resistente a ataques de diccionario", "Vuelve a usar TKIP", "Elimina el cifrado", "Exige un servidor RADIUS"], a: 0, d: 3, e: "SAE (Simultaneous Authentication of Equals) protege incluso con contraseñas débiles." },
      { q: "¿Qué deben hacer los canales DFS de 5 GHz?", o: ["Detectar radares y cambiar de canal si encuentran uno", "Usar solo 20 MHz", "Transmitir a más potencia", "Funcionar solo en interiores de 2,4 GHz"], a: 0, d: 4, e: "Comparten la banda con radares meteorológicos y militares, que tienen prioridad." },
    ],
  },
  {
    id: "m48", fase: 7, icono: "🤖", titulo: "IA y operación de la red: prompts, automatización, SNMP y syslog",
    resumen: "IA agéntica, cómo escribir buenos prompts sin filtrar datos, enfoques de gestión, IaC, Ansible, SNMP y los niveles de syslog.",
    lab: "cli",
    teoria: `
<p>El temario 2.0 agrega la <b>inteligencia artificial</b> como herramienta de trabajo del técnico de redes, junto a la automatización y el monitoreo clásicos.</p>
<p><b>IA agéntica</b> (<i>agentic AI</i>). Un chatbot responde preguntas; un <b>agente</b> recibe un objetivo, hace un plan, usa herramientas (leer configuraciones, ejecutar comandos show, abrir tickets) y actúa en varios pasos. Por eso se le da el mínimo de permisos, se registra lo que hace y se exige aprobación humana antes de cualquier cambio en producción.</p>
<p><b>Cómo armar un buen prompt</b> (<i>prompt selection</i>):</p>
<ul><li><b>Persona</b>: el papel que debe tomar («actúa como ingeniero de redes con experiencia en OSPF»).</li>
<li><b>Instrucciones</b>: la tarea concreta y sus límites («revisa esta configuración y señala errores; no inventes comandos»).</li>
<li><b>Formato de salida</b>: cómo quieres la respuesta (tabla, lista de pasos, JSON, comandos listos para pegar).</li>
<li><b>Clasificación de datos</b>: antes de pegar algo, piensa si es público, interno o confidencial. Contraseñas, claves, IP públicas de la empresa y configuraciones completas no se pegan en una IA pública; se borran o se cambian por ejemplos.</li></ul>
<p><b>Enfoques de gestión</b> (<i>management approaches</i>).</p>
<table class="t"><tr><th>Enfoque</th><th>Cómo funciona</th></tr>
<tr><td>Equipo por equipo</td><td>CLI o web en cada router y switch; lento y propenso a errores</td></tr>
<tr><td>Con controlador</td><td>un controlador (SDN) habla con las apps por una <b>API northbound</b> (REST) y con los equipos por una <b>southbound</b> (NETCONF, RESTCONF, CLI)</td></tr>
<tr><td>En la nube</td><td>los equipos se registran en un panel web del fabricante</td></tr>
<tr><td>Automatización</td><td>scripts y herramientas (Python, Ansible) aplican cambios a muchos equipos</td></tr>
<tr><td>Infraestructura como código (IaC)</td><td>la configuración deseada vive en archivos con control de versiones (Git) y se aplica de forma declarativa y repetible</td></tr></table>
<p><b>Ansible</b> no necesita agente: se conecta por <b>SSH</b> (o por API), lee un <b>inventario</b> de equipos y ejecuta <b>playbooks</b> escritos en <b>YAML</b>. Sus módulos son <b>idempotentes</b>: si el equipo ya está como se pide, no cambian nada.</p>
<p><b>SNMP.</b> Un <b>gestor</b> (NMS) consulta a los <b>agentes</b> de los equipos. Los datos se organizan en la <b>MIB</b> y cada valor tiene un <b>OID</b>. Las consultas (<i>get</i>, <i>set</i>) van a UDP 161; los avisos que envía el equipo por su cuenta (<i>trap</i>, o <i>inform</i> con confirmación) van a UDP 162. SNMPv1 y v2c usan una <i>community</i> en texto plano; <b>SNMPv3</b> añade usuarios, autenticación y cifrado.</p>
<p><b>Syslog</b> envía los mensajes del equipo a un servidor (UDP 514). Cada mensaje tiene una <b>facility</b> (de dónde viene, como LINK u OSPF, o local0–local7 al enviarlo) y una <b>severidad</b> de 0 a 7. Cuanto menor el número, más grave:</p>
<table class="t"><tr><th>Nivel</th><th>Nombre</th><th>Nivel</th><th>Nombre</th></tr>
<tr><td>0</td><td>Emergency</td><td>4</td><td>Warning</td></tr>
<tr><td>1</td><td>Alert</td><td>5</td><td>Notice</td></tr>
<tr><td>2</td><td>Critical</td><td>6</td><td>Informational</td></tr>
<tr><td>3</td><td>Error</td><td>7</td><td>Debugging</td></tr></table>
<p>Un mensaje como <code>%LINK-3-UPDOWN: Interface GigabitEthernet0/1, changed state to down</code> se lee: facility LINK, severidad 3 (Error), nemónico UPDOWN y descripción. <code>logging trap warnings</code> envía al servidor los niveles 0 a 4.</p>`,
    formulas: [["Severidades de syslog", "0 Emergency · 1 Alert · 2 Critical · 3 Error · 4 Warning · 5 Notice · 6 Informational · 7 Debugging"], ["Puertos de monitoreo", "SNMP get/set UDP 161 · traps UDP 162 · syslog UDP 514"], ["Formato del mensaje", "%FACILITY-SEVERIDAD-NEMÓNICO: descripción"]],
    ejemplo: `<p><b>Pedirle ayuda a una IA con un problema de OSPF sin filtrar datos.</b></p>
<pre>Actúa como ingeniero de redes con experiencia en OSPF.
Dos routers no pasan de EXSTART. Abajo va la salida de
show ip ospf interface de ambos (IP cambiadas por 10.x).
Dime la causa más probable y los comandos para comprobarla,
en una lista numerada. No propongas cambios sin explicar el riesgo.</pre>
<p>Tiene persona, instrucciones, formato de salida y datos ya limpiados. La respuesta típica señalará un MTU distinto; la decisión de cambiarlo sigue siendo tuya.</p>`,
    error: "Pegar en una IA pública la running-config completa, con contraseñas, claves SNMP e IP reales de la empresa. Otro error del examen: pensar que la severidad 7 es la más grave, cuando es la 0.",
    quiz: [
      { q: "¿Cuál es la severidad de syslog más grave?", o: ["0 (Emergency)", "7 (Debugging)", "3 (Error)", "5 (Notice)"], a: 0, d: 1, e: "Cuanto menor el número, más grave el mensaje." },
      { q: "¿Qué añade SNMPv3 frente a v2c?", o: ["Autenticación y cifrado", "Más OID", "Soporte de IPv6 únicamente", "Traps por TCP"], a: 0, d: 1, e: "v1 y v2c solo usan una community en texto plano." },
      { q: "En un prompt, la frase «actúa como ingeniero de redes senior» define…", o: ["La persona", "El formato de salida", "La clasificación de datos", "La temperatura"], a: 0, d: 1, e: "La persona es el papel desde el que debe responder la IA." },
      { q: "¿A qué puerto llegan los traps SNMP al gestor?", o: ["UDP 162", "UDP 161", "TCP 22", "UDP 514"], a: 0, d: 2, e: "Las consultas get/set van al agente en UDP 161; los traps, al gestor en UDP 162." },
      { q: "¿Cómo se comunica Ansible con los equipos de red?", o: ["Sin agente, por SSH o API, con playbooks en YAML", "Con un agente instalado en cada switch", "Solo por SNMP", "Por Telnet obligatoriamente"], a: 0, d: 2, e: "No hace falta instalar nada en los equipos." },
      { q: "Antes de pegar una configuración en una IA pública debes…", o: ["Quitar contraseñas, claves y datos confidenciales", "Pegarla completa para mayor precisión", "Convertirla a PDF", "Enviarla por SNMP"], a: 0, d: 2, e: "Es la clasificación de datos: lo confidencial no sale de la empresa." },
      { q: "En %LINK-3-UPDOWN, ¿qué indica el 3?", o: ["La severidad: Error", "El número de interfaz", "Tres reintentos", "El proceso OSPF"], a: 0, d: 3, e: "El formato es %FACILITY-SEVERIDAD-NEMÓNICO." },
      { q: "Con logging trap warnings, ¿qué niveles se envían al servidor syslog?", o: ["Del 0 al 4", "Solo el 4", "Del 4 al 7", "Todos"], a: 0, d: 3, e: "Se envía el nivel indicado y todos los más graves." },
      { q: "En una arquitectura con controlador, ¿qué une el controlador con las aplicaciones?", o: ["La API northbound (por ejemplo, REST)", "La API southbound", "El protocolo STP", "Los traps SNMP"], a: 0, d: 3, e: "Southbound es hacia los equipos (NETCONF, RESTCONF)." },
      { q: "¿Qué diferencia a un agente de IA de un chatbot?", o: ["El agente planifica y usa herramientas para actuar en varios pasos", "El agente no usa modelos de lenguaje", "El chatbot puede cambiar configuraciones solo", "No hay diferencia"], a: 0, d: 3, e: "Por eso necesita permisos mínimos y aprobación humana antes de cambiar algo." },
      { q: "Un playbook idempotente se ejecuta dos veces seguidas. ¿Qué hace la segunda vez?", o: ["No cambia nada si los equipos ya están como se pide", "Duplica la configuración", "Borra lo aplicado la primera vez", "Falla siempre"], a: 0, d: 4, e: "La idempotencia permite repetir la automatización sin miedo." },
    ],
  },
];
