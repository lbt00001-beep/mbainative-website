# Estudio en Profundidad sobre la Sostenibilidad del Sistema Público de Pensiones en España (Horizonte 2026–2070)

> [!IMPORTANT]
> **Tesis Central del Estudio:** El sistema público de pensiones español, basado en un modelo de **reparto (*pay-as-you-go*) de prestación definida**, afronta entre 2026 y 2050 su mayor prueba de estrés demográfico por la jubilación masiva de la generación del *baby boom* (nacidos entre 1958 y 1977). Aunque las reformas de 2021–2023 (Ley 21/2021 y RDL 2/2023) han permitido superar formalmente la **regla de gasto nacional** (situando el gasto neto medio proyectado en el **13,0 % del PIB** frente al umbral del **13,3 %** según las evaluaciones de la AIReF de 2025 y 2026), **el cumplimiento normativo no equivale a sostenibilidad fiscal real**. El equilibrio del sistema descansa de forma creciente en transferencias impositivas del Estado (que cubren un agujero o déficit básico de **~55.000–64.000 M€ anuales**) y en un aumento de la presión sobre las rentas del trabajo.

---

## 0. Las 3 Grandes Preguntas Clave: De la Intuición a los Números Reales

Antes de entrar en la formulación técnica, conviene contrastar con cifras exactas las tres ideas fundamentales que suelen citarse en el debate público:

### 0.1. "¿La Seguridad Social recauda unos 150.000 M€ y gasta más de 200.000 M€ solo en pensiones?"

**Tu intuición es totalmente acertada en órdenes de magnitud.** Actualizando las cifras al cierre del bienio **2025–2026** (tras el fuerte aumento de afiliación hasta >21,3 millones de cotizantes y las subidas de cotizaciones del MEI y bases máximas), la foto real en miles de millones de euros anuales es la siguiente:

| Concepto Presupuestario (Anualizado 2025–2026) | Importe Aproximado (M€) | Explicación Clara |
| :--- | :--- | :--- |
| **1. Ingresos por Cotizaciones Sociales efectivas (caja pura)** | **~162.000 – 168.000 M€** | Lo que realmente pagan empresas, trabajadores y autónomos en sus nóminas/cuotas (hace tres años eran esos ~145.000–150.000 M€ que tenías en mente). |
| **2. Gasto en Pensiones Contributivas de la Seguridad Social** | **~200.000 – 204.000 M€** | Nómina mensual ordinaria de ~14.540 M€ × 14 pagas (jubilación, viudedad, incapacidad permanente, orfandad). |
| **3. Gasto en Pensiones de Clases Pasivas (Funcionarios)** | **~21.000 – 22.000 M€** | Maestros, militares, policías, jueces y funcionarios del Estado jubilados (integrados ahora en el Ministerio de Seguridad Social). |
| **4. Gasto en Pensiones No Contributivas y Complementos a Mínimos** | **~11.000 – 12.000 M€** | Personas sin cotización suficiente o cuyas pensiones contributivas no llegan a la pensión mínima legal. |
| **= TOTAL GASTO PÚBLICO EN PENSIONES (2 + 3 + 4)** | **~224.000 – 228.000 M€** | **Supera ampliamente los 200.000 M€ anuales** (~13,4 % del PIB español). |
| **5. Otras prestaciones contributivas de la Seguridad Social** | **~23.000 – 25.000 M€** | Bajas médicas (Incapacidad Temporal, disparada por encima de 15.000 M€), permisos de paternidad/maternidad y gestión. |
| **= TOTAL GASTO DEL SISTEMA DE SEGURIDAD SOCIAL** | **~247.000 – 253.000 M€** | Gasto total que debe financiarse cada año. |
| **¿Cuál es el "Agujero Real" (Déficit Contributivo Básico)?** | **-58.000 a -64.000 M€ / año** | **Las cotizaciones (~165.000 M€) no alcanzan ni para pagar solo las pensiones contributivas (~203.000 M€)**, y mucho menos el total del sistema (~250.000 M€). |

> [!NOTE]
> **¿Cómo se pagan entoncesesos ~60.000 millones que faltan cada año?** El Estado transfiere cada año más de **45.000–50.000 M€ desde los Presupuestos Generales del Estado** (dinero recaudado con IRPF, IVA e Impuesto de Sociedades) más préstamos del Tesoro, bautizándolo como *"financiación de gastos impropios"* para que en la contabilidad oficial de la Seguridad Social parezca que casi no hay déficit. Pero el dinero sale del mismo bolsillo: el contribuyente español.

---

### 0.2. "¿La regla del 13,3 % del PIB se va cumpliendo por los pelos?"

Sí, se cumple por apenas **3 décimas (13,0 % frente a 13,3 %)**, pero porque **la regla tiene un diseño contable muy particular** que conviene entender:

1. **No mide lo que gastamos hoy ni lo que gastaremos en el peor momento (2045), sino una media de 29 años (2022–2050):** Al promediar los años 2022–2028 (donde el gasto es del ~13,0 %–13,5 % del PIB porque aún se están empezando a jubilar los *baby boomers*) con los años 2040–2050 (donde el gasto bruto subirá al **16,1 %–16,5 % del PIB**), la media del gasto bruto sale en el **14,6 % del PIB**.
2. **Al gasto bruto (14,6 %) le resta las subidas de impuestos/cotizaciones (1,6 %):** La ley escrita por el Gobierno permite que al 14,6 % de gasto medio se le resten las nuevas subidas de cotizaciones aprobadas hasta 2050 (MEI, destope de bases máximas, cuota de solidaridad y subida a autónomos), que la AIReF estima en el **1,6 % del PIB**.
3. **La resta mágica:** $14,6\% \text{ (Gasto real medio)} - 1,6\% \text{ (Subidas de cotizaciones)} = \mathbf{13,0\% \text{ (Gasto "neto" de la regla)}}$. Por eso la AIReF dijo en 2025 y 2026: *"Se cumple la ley formalmente (13,0 % < 13,3 %), pero esto NO garantiza la sostenibilidad fiscal real"*.

---

### 0.3. "¿Cuando pase el Baby Boom (después de 2050) las cosas irán mucho mejor?"

**Es una verdad a medias: la presión dejará de empeorar hacia 2050, pero NO volveremos a la situación cómoda de principios de siglo.** ¿Por qué?

```mermaid
xychart-beta
    title "La Trampa Post-Baby Boom: Gasto Bruto en Pensiones (% PIB, 2022-2070)"
    x-axis [2022, 2030, 2040, 2048, 2055, 2060, 2070]
    y-axis "Gasto en Pensiones (% PIB)" 11 --> 18
    line [12.9, 14.1, 15.9, 16.7, 16.0, 15.4, 15.1]
```

- **Lo que es cierto:** Entre **2045 y 2050** se alcanzará el pico máximo de pensionistas (~16 millones de pensiones) porque toda la generación del *baby boom* (nacidos entre 1958 y 1977, cuando en España nacían **650.000–680.000 bebés al año**) estará jubilada. A partir de 2050–2055, esa generación irá falleciendo gradualmente y entrarán a jubilarse los nacidos en los años 80 y 90 (generaciones más pequeñas).
- **Por qué el problema NO desaparece después de 2050:** Porque para pagar una pensión en 2055 o 2065 no solo importa cuántos jubilados hay, sino **cuántos trabajadores activos quedan debajo sosteniéndolos**.
  - En los años 70 nacían **670.000 niños al año** (2,8 hijos por mujer).
  - En los años 90 nacían **390.000 niños al año** (1,25 hijos por mujer).
  - En 2024–2026 nacen apenas **320.000 niños al año** (**1,12 hijos por mujer**, una de las natalidades más bajas del planeta).
- **Conclusión demográfica:** En 2060 habrá menos jubilados que en 2048, pero los trabajadores en edad de trabajar que tienen que pagarles la pensión (los nacidos entre 2000 y 2040) serán **una generación todavía más pequeña**, y además los jubilados de 2060 vivirán de media **24 o 25 años cobrando pensión**. Por eso la pirámide no vuelve a ser un triángulo, sino que se queda como un **rectángulo o cilindro permanente**, dejando el gasto estancado por encima del **15 % del PIB** incluso en 2060–2070 si no se reforma la fórmula de cálculo.

---

## 1. Fundamentos Teóricos y Ecuación de Equilibrio Actuarial

El sistema de la Seguridad Social española opera bajo un esquema de **reparto**: las cotizaciones sociales de los trabajadores en activo financian en tiempo real las prestaciones de las clases pasivas, respaldadas de manera subsidiaria por el Presupuesto del Estado.

### 1.1. La identidad contable del sistema de reparto

En ausencia de endeudamiento o transferencias tributarias externas, el equilibrio financiero instantáneo en el periodo $t$ exige que los ingresos por cotizaciones igualen al gasto en prestaciones:

$$N_t \cdot W_t \cdot c_t = P_t \cdot B_t$$

Donde:
- $N_t$: Número de afiliados ocupados cotizantes en el periodo $t$.
- $W_t$: Salario medio sujeto a cotización (base media de cotización).
- $c_t$: Tipo de cotización efectivo medio destinado a cubrir contingencias de pensiones.
- $P_t$: Número total de pensionistas (o número de pensiones en vigor).
- $B_t$: Pensión media del sistema en el periodo $t$.

Reordenando los términos para expresar el **gasto en pensiones sobre el PIB** ($G_t / Y_t$) y la condición de equilibrio del tipo de cotización necesario ($c_t^*$), obtenemos las dos identidades estructurales clave:

$$c_t^* = \underbrace{\left(\frac{P_t}{N_t}\right)}_{\substack{\text{Inversa de la ratio} \\ \text{de soporte demográfico}}} \times \underbrace{\left(\frac{B_t}{W_t}\right)}_{\substack{\text{Tasa de beneficio} \\ \text{o generosidad media}}}$$

$$\frac{\text{Gasto en Pensiones}_t}{\text{PIB}_t} = \underbrace{\left(\frac{\text{Población } \ge 65}{\text{Población } 16\text{--}64}\right)}_{\text{ Tasa de Dependencia Demográfica }} \times \underbrace{\left(\frac{\text{Pensionistas}}{\text{Población } \ge 65}\right)}_{\text{ Tasa de Cobertura }} \times \underbrace{\left(\frac{\text{Pensión Media}}{\text{PIB por ocupado}}\right)}_{\text{ Efecto Generosidad / Productividad }} \times \underbrace{\left(\frac{\text{Población } 16\text{--}64}{\text{Ocupados}}\right)}_{\text{ Inversa de la Tasa de Empleo }}$$

---

## 2. Radiografía Empírica del Sistema (Situación en 2025–2026)

| Indicador Clave | Valor de Referencia (2025–2026) | Tendencia y Observaciones Técnicas |
| :--- | :--- | :--- |
| **Nómina mensual contributiva ordinaria** | **~14.540 M€ / mes** (14 pagas) | Crecimiento interanual del **~6,3 %** (impulsado por IPC + nuevas altas + volumen). |
| **Gasto anual total en pensiones públicas** | **~13,4 % del PIB** (~225.000 M€ incl. Clases Pasivas y no contributivas) | Crecimiento superior al PIB nominal en ausencia de inflación extraordinaria. |
| **Pensión media del sistema** | **~1.375 – 1.376 € / mes** | Incluye jubilación, viudedad, incapacidad permanente, orfandad y favor de familiares. |
| **Pensión media de jubilación** | **~1.576 – 1.577 € / mes** | Régimen General: **>1.735 €/mes** \| Autónomos (RETA): **~1.063 €/mes**. |
| **Pensión media de nuevas altas de jubilación** | **>1.710 € / mes** | **Efecto sustitución:** quienes entran cobran entre un 20 % y un 30 % más que quienes fallecen. |
| **Revalorización anual general (2026)** | **+2,7 %** (tras +3,8 % en 2024 y +2,8 % en 2025) | Blindaje legal conforme al IPC medio de diciembre a noviembre (Art. 58 LGSS). |
| **Ratio Cotizantes / Pensionista** | **~2,51 cotizantes por pensionista** | Máximo desde 2011 gracias al ciclo laboral e inmigración, pero insuficiente por cuantías. |
| **Tasa de sustitución bruta (OCDE / UE)** | **~75 % – 80 %** (vs. **45 % – 58 %** media UE/OCDE) | La primera pensión respecto al último salario es de las más elevadas de la OCDE. |
| **Euro recibido por euro cotizado** | **~1,60 € – 2,28 € recibidos por cada 1 € cotizado** | Tasa de retorno interna real (~3,5 % anual) superior al crecimiento potencial del PIB (~1,5 %). |

---

## 3. Estudio Microeconómico por Tramos Salariales y Autónomos (2026–2045)

La reforma de 2021–2023 (RDL 2/2023) decidió no recortar explícitamente la pensión inicial de los salarios bajos y medios, pero introdujo un **fuerte aumento de cotizaciones y un recorte implícito de la tasa de sustitución para los salarios medios-altos y altos** a través de tres mecanismos acumulativos:

1. **Mecanismo de Equidad Intergeneracional (MEI):** Sobrecotización para todos los trabajadores del **0,9 % en 2026** (0,75 % empresa + 0,15 % trabajador), que sube hasta el **1,2 % desde 2029 hasta 2050** (1,0 % empresa + 0,2 % trabajador). **No da derecho a un solo euro más de pensión.**
2. **Destope asimétrico de Bases Máximas vs. Pensión Máxima (2024–2050):**
   - La **Base Máxima de Cotización** (situada en **~4.909 €/mes o ~58.908 €/año en 2025** y **~5.101 €/mes o ~61.214 €/año en 2026**) sube cada año el **IPC + 1,2 % adicional** entre 2024 y 2050. En términos reales (descontando la inflación), **la base máxima subirá un +38 % real hasta 2050** (equivale a unos ~84.500 €/año en euros constantes de hoy).
   - En cambio, la **Pensión Máxima** (~3.267 €/mes en 14 pagas en 2025; **~3.359 €/mes o ~47.034 €/año en 2026**) solo sube el **IPC + 0,115 % anual** hasta 2050. Es decir, en 25 años la pensión máxima apenas crecerá un **+3 % real** mientras la base por la que se obliga a cotizar sube un **+38 % real**.
3. **Cuota de Solidaridad (2025–2045):** Una cotización extra puramente solidaria (como un impuesto, sin generar pensión) que se aplica a la parte del sueldo bruto que supere la base máxima:
   - **Tramo 1** (Primer 10 % por encima de la base máxima): sube del **0,92 % en 2025** (1,15 % en 2026) hasta el **5,5 % en 2045**.
   - **Tramo 2** (Del +10 % al +50 % sobre la base máxima): sube del **1,00 % en 2025** (1,25 % en 2026) hasta el **6,0 % en 2045**.
   - **Tramo 3** (Todo lo que supere el +50 % de la base máxima): sube del **1,17 % en 2025** (1,46 % en 2026) hasta el **7,0 % en 2045**.

### 3.1. Simulación Numérica en Euros Constantes (4 Perfiles de Asalariados + Autónomos)

Veamos cómo impactan estas medidas (en **euros constantes de 2026**, descontando la inflación para comparar poder adquisitivo real) en el coste de cotización anual (empresa + trabajador) y en la pensión respecto al salario:

| Perfil de Trabajador (Euros constantes de 2026) | Cotización Total Anual Hoy (2026) *(Empresa + Trabajador)* | Sobrecoste Adicional Anual en 2045–2050 *(en € de hoy)* | Pensión Inicial Bruta Hoy (% sobre sueldo) | Pensión Inicial Bruta en 2050 (% sobre sueldo) | Diagnóstico Microeconómico del Perfil |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Perfil 1: Salario Frecuente (24.000 € brutos/año)** | **~8.928 €/año** (37,2 % incl. MEI 0,9 %) | **+72 €/año** (solo el +0,3 % restante del MEI hasta el 1,2 %) | **~19.200 €/año** (**~80 %** del salario) | **~18.500 €/año** (**~77 %** del salario) | **Protegido en pensión**, aunque soporta el MEI en nómina y menor margen de subida salarial empresarial. |
| **Perfil 2: Salario Cualificado Medio (45.000 € brutos/año)** | **~16.740 €/año** | **+135 €/año** (subida MEI al 1,2 %) | **~35.500 €/año** (**~79 %** del salario) | **~33.750 €/año** (**~75 %** del salario) | Le afecta el aumento del MEI y el paso al cómputo de 27/29 años a partir de 2040 si tuvo sueldos bajos al inicio de su carrera. |
| **Perfil 3: Técnico / Mando Intermedio (75.000 € brutos/año)** *(Supera la base máxima actual de ~61.214 €)* | **~22.937 €/año** (cotiza topado en 61.214 € + 165 € de Cuota Solidaridad) | **+5.095 €/año más de cotización** *(En 2050 la base máxima habrá subido a ~84.500 € y absorberá sus 75.000 € íntegros al 37,5 %)* | **~47.034 €/año** (Pensión máxima = **62,7 %** de su sueldo) | **~48.450 €/año** (Pensión máxima = **64,6 %**, tras pagar un **22 % más** de cotizaciones) | **El gran pagador de la reforma:** Paga **>5.000 €/año adicionales** en cotizaciones reales por el destope de bases a cambio de casi la misma pensión máxima. |
| **Perfil 4: Directivo / Alta Cualificación (120.000 € brutos/año)** | **~23.560 €/año** (Base máxima 61.214 € + ~788 € de Cuota Solidaridad) | **+10.350 €/año más de cotización** *(Cotizará al 37,5 % hasta ~84.500 € + Cuota de Solidaridad del 5,5 %–6 % sobre los 35.500 € restantes)* | **~47.034 €/año** (Pensión máxima = **39,2 %** de su sueldo) | **~48.450 €/año** (Pensión máxima = **40,3 %** de su sueldo) | **Pérdida drástica de contributividad:** Su cotización sube un **+44 % en términos reales** sin recibir pensión adicional; su tipo marginal (IRPF + SS) supera el **54 %**. |
| **Perfil 5: Autónomo Profesional (RETA) con 45.000 € de rendimiento neto** | **~5.400 – 6.200 €/año** (Tramo intermedio del nuevo sistema por ingresos reales) | **+3.800 a +5.500 €/año** *(Convergencia progresiva hacia la cotización por el 100 % de sus rendimientos netos reales)* | **~16.500 €/año** (históricamente cotizaban por base mínima: ~36 % de sus ingresos) | **~28.000 – 31.000 €/año** (**~65 %** de sus ingresos reales) | A diferencia de los sueldos altos del Régimen General, el autónomo que sube su cuota **sí mejora su futura pensión**, pero sufre una fuerte merma de liquidez presente. |

---

## 4. Transición a un Sistema de Cuentas Nocionales en España: Cómo Funcionaría Paso a Paso

Tanto **FEDEA** como el **Banco de España** y la **OCDE** coinciden en que el problema de fondo del sistema español es que es de **Prestación Definida** (promete una pensión fija muy alta basada solo en los últimos 25/27 años, sin importar cuánto se haya cotizado antes ni cuántos años vaya a vivir la generación que se jubila).

La solución adoptada con enorme éxito por **Suecia (1994–1999)**, **Italia (Reforma Dini/Fornero)**, **Polonia** o **Noruega** son las **Cuentas Nocionales de Contribución Definida (NDC)**.

### 4.1. ¿Qué es exactamente una Cuenta Nocional (explicado de forma sencilla)?

Imagina que en la web o app de la Seguridad Social cada trabajador español tiene una **"Cuenta Personal de Jubilación"** (como si fuera un plan de pensiones bancario, pero público y virtual):

1. **Sigue siendo un sistema de reparto (no se privatiza):** El dinero que tú y tu empresa cotizáis este mes sigue usándose hoy para pagar a los abuelos que están jubilados ahora. No hay que buscar billones de euros para cambiar el sistema.
2. **Tu "Hucha Virtual" acumula cada euro cotizado desde tu primer empleo:** Cada mes, las cotizaciones destinadas a jubilación (por ejemplo, el 24 % de tu sueldo bruto) se apuntan en tu Cuenta Nocional personal. Si en un año ganas 30.000 €, se apuntan **7.200 €** en tu cuenta virtual.
3. **Tu saldo crece cada año al ritmo de la economía española ($g$):** Para que la inflación no se coma tus aportaciones de cuando tenías 25 años, el Estado revaloriza el saldo de tu cuenta cada año con un "interés nocional" igual al **crecimiento del PIB nominal o de la masa salarial total del país** (por ejemplo, IPC + crecimiento real del PIB $\approx 3,5\%$ anual).
4. **El día que decides jubilarte, se aplica la fórmula actuarial justa:** Cuando cumples la edad mínima elegible (por ejemplo, a partir de los 63 años y sin edad obligatoria de retiro), el sistema mira cuánto dinero has acumulado en tu Cuenta Nocional (supongamos **320.000 € virtuales**) y lo divide entre un **Factor deConversión Actuarial** que depende exclusivamente de cuántos años de esperanza de vida le quedan a tu generación a esa edad exacta:

$$\text{Pensión Anual Inicial} = \frac{\text{Saldo Acumulado en tu Cuenta Nocional } (K_J)}{\text{Factor Divisor según Esperanza de Vida a la edad } J}$$

### 4.2. Ejemplo Numérico Real: El caso de "Carlos" (Salario medio de 30.000 €/año en euros constantes)

Supongamos que Carlos trabaja **38 años** con un salario medio real de **30.000 € anuales** (en euros de hoy), que el tipo de cotización acreditado a jubilación es del **24 %** (7.200 €/año) y que la economía crece un **1,5 % real anual** por encima de la inflación:

- Al cabo de 38 años de trabajo, gracias a sus aportaciones (273.600 €) más la capitalización al ritmo del PIB real (1,5 % anual), el saldo acumulado en la Cuenta Nocional de Carlos a los **65 años** es de **~365.000 €** (en poder adquisitivo constante).
- **¿Qué pasa según la edad a la que Carlos decida jubilarse?** (Considerando que la esperanza de vida en España a los 65 años es de ~21,5 años):

| Edad a la que Carlos decide jubilarse | Saldo en su Cuenta Nocional | Esperanza de vida restante a esa edad | Pensión Mensual Inicial (14 pagas) | Tasa de Sustitución sobre su sueldo | ¿Por qué no desequilibra nunca a la Seguridad Social? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Se jubila pronto: a los 63 años** *(36 años cotizados)* | **338.000 €** | **23,3 años** | **~1.195 € / mes** | **55,8 %** | Cobra durante 2 años más y cotizó 2 años menos: su pensión se ajusta sola de forma matemática sin arruinar al sistema. |
| **Se jubila a los 65 años** *(38 años cotizados)* | **365.000 €** | **21,5 años** | **~1.390 € / mes** | **64,9 %** | Equilibrio actuarial perfecto: recibe exactamente lo aportado capitalizado al PIB. |
| **Se jubila a los 67 años** *(40 años cotizados)* | **394.000 €** | **19,7 años** | **~1.630 € / mes** | **76,1 %** | Cotizó 2 años más y cobrará durante 1,8 años menos: obtiene una pensión alta sin generar déficit al Estado. |

> [!TIP]
> **¿Y qué pasa con quien tuvo paro, enfermedades o salarios muy bajos?** En el modelo sueco, el sistema tiene dos capas nítidamente separadas:
> 1. **Durante la vida laboral:** Cuando una persona está en paro cobrando prestación, de baja por maternidad/paternidad o cuidando hijos pequeños, **el Estado ingresa dinero real (de los impuestos generales) en su Cuenta Nocional** para que no tenga "lagunas".
> 2. **Al jubilarse (Pensión Garantizada):** Si al dividir su Cuenta Nocional a un trabajador vulnerable le sale una pensión inferior al mínimo digno (por ejemplo, menos de 950 €/mes), el Estado le abona un **Complemento de Pensión Garantizada** pagado al 100 % con impuestos generales, separando con transparencia total la **solidaridad social** del **seguro contributivo**.

### 4.3. Cómo hacer la Transición en España sin perjudicar a nadie (Regla de "Pro-rata Temporis")

El mayor temor político ante las cuentas nocionales es: *"¿Cómo cambiamos las reglas a quien lleva ya 30 años cotizando?"*. La respuesta técnica (aplicada en Suecia e Italia) es una **transición por cohortes de edad durante 15–20 años**:

```mermaid
flowchart TD
    Poblacion["Trabajadores y Jubilados en España (Año de inicio: 2027)"] --> G1["Grupo 1: Ya jubilados o mayores de 55 años (Nacidos antes de 1972)"]
    Poblacion --> G2["Grupo 2: Generación puente de 35 a 55 años (Nacidos entre 1972 y 1992)"]
    Poblacion --> G3["Grupo 3: Jóvenes menores de 35 años y nuevos afiliados (Nacidos desde 1993)"]

    G1 --> R1["100 % Sistema Actual: No se les toca ni un euro ni una regla. Seguridad jurídica total."]
    G2 --> R2["Sistema Mixto Proporcional (Pro-rata): Los años ya cotizados hasta 2027 se calculan con la regla antigua; los años desde 2027 con Cuenta Nocional."]
    G3 --> R3["100 % Cuenta Nocional + Plan de Empleo (Pilar 2) por defecto desde su primer contrato."]
```

1. **Reconstrucción automática de cuentas virtuales:** La Tesorería General de la Seguridad Social (TGSS) dispone del historial informatizado completo de bases de cotización mes a mes de todos los afiliados desde los años 80. En menos de 6 meses puede mostrar en la app *Import@ss* de cada ciudadano su saldo nocional acumulado al céntimo.
2. **Fórmula Mixta para la generación de 35 a 55 años:** Si un trabajador tiene hoy 45 años (lleva 20 años cotizados en el sistema antiguo y cotizará otros 20 años en el nuevo sistema), el día que se jubile su pensión será exactamente el **50 % calculado con la ley actual + el 50 % calculado con su Cuenta Nocional**. No hay saltos bruscos ni "escalones" injustos entre quien nace el 31 de diciembre y el 1 de enero.

---

## 5. Matriz de Escenarios a 2050 y Conclusiones Estratégicas

| Escenario | Supuestos Macro-Demográficos | Gasto Bruto en Pensiones (2048–2050) | Transferencias del Estado Requeridas | Deuda Pública Total (2050) | Viabilidad Político-Económica |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1. Escenario Central (AIReF / Ageing Report)** | Crecimiento PIB potencial ~1,3 %; Inmigración neta ~300k/año; Tasa paro ~10 %; Políticas actuales constantes. | **16,1 % – 16,5 % del PIB** | **~5,0 % – 6,0 % del PIB** (>100.000 M€ a precios actuales) | **~123 % del PIB** | **Tensión alta:** Exige subidas continuas de impuestos (IRPF/IVA) o recortes en otras partidas del Estado del Bienestar. |
| **2. Escenario Optimista (Gobierno / Productividad Alta)** | Salto en productividad (>1,8 % anual); Pleno empleo estructural (paro <7 %); Edad efectiva de retiro >66,5 años. | **14,5 % – 15,0 % del PIB** | **~3,5 % del PIB** | **~95 % – 100 % del PIB** | **Baja probabilidad histórica:** España promedia un crecimiento de la PTF <0,5 % anual en las últimas dos décadas. |
| **3. Escenario de Estrés (Estancamiento / Tipos Altos)** | Crecimiento PIB <1,0 %; Menor flujo migratorio o baja cualificación; Tipos de interés reales de deuda >2,5 %. | **17,5 % – 18,2 % del PIB** | **>7,0 % del PIB** | **>145 % – 155 % del PIB** | **Inviable:** Activaría mecanismos correctores forzosos bajo intervención de las reglas fiscales de la UE. |
| **4. Escenario de Reforma Estructural (Transición a Cuentas Nocionales + Pilar 2)** | Transición gradual en 15 años hacia cuentas nocionales + adscripción automática a planes de empleo + ajuste automático por longevidad. | **Estabilizado en ~13,0 % – 13,5 % del PIB** | **Acotado al ~2,0 % del PIB** (solo pensiones mínimas y no contributivas) | **<85 % del PIB** | **Óptimo técnico, alto coste político a corto plazo:** Requiere un nuevo Pacto de Toledo con consenso de Estado intergeneracional. |
