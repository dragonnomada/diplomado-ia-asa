import fs from 'node:fs/promises';
import { Workbook, SpreadsheetFile } from '@oai/artifact-tool';

const outDir = process.cwd();
const outFile = `${outDir}/Evaluacion_desempeno_instructores_aviacion.xlsx`;
const wb = Workbook.create();
const COLORS = {dark:'#233B50', mid:'#336B87', pale:'#DDEBF2', header:'#E9EFF3', text:'#1F2933', amber:'#FFF2CC', green:'#E2F0D9'};
const font = 'Helvetica Neue';

const qi = [
  ['I-Q01','Experiencia aplicada','¿Has participado en proyectos relacionados con las capacitaciones que impartes? Describe el proyecto, tu responsabilidad, la relación con el contenido del curso y el resultado obtenido. Se sancionarán respuestas breves o limitadas a “sí/no”.',['Ha participado en proyectos relacionados','No ha participado en proyectos relacionados','Relaciona los proyectos con los cursos que imparte']],
  ['I-Q02','Actualización técnica','Explica cómo mantienes actualizados tus conocimientos sobre seguridad de aviación, operación aeroportuaria y factor humano. Incluye un ejemplo reciente de aprendizaje aplicado en el aula. Se sancionarán respuestas breves o limitadas a “sí/no”.',['Describe acciones concretas de actualización','No evidencia actualización reciente','Aplica el aprendizaje actualizado en sus cursos']],
  ['I-Q03','Adaptación didáctica','Relata una ocasión en la que tuviste que adaptar una capacitación por diferencias de experiencia, función o ritmo de aprendizaje del grupo. Explica el ajuste y su efecto. Se sancionarán respuestas breves o limitadas a “sí/no”.',['Identifica necesidades diferentes en el grupo','Describe una adaptación didáctica concreta','No demuestra efecto o resultado de la adaptación']],
  ['I-Q04','Gestión de incidentes y seguridad','Describe una situación real o simulada de riesgo, incidente o desviación operacional que hayas utilizado para enseñar. Explica cómo la analizaste y qué aprendizaje buscaste generar. Se sancionarán respuestas breves o limitadas a “sí/no”.',['Integra un caso de seguridad u operación','Conecta causas, decisiones y consecuencias','No define el aprendizaje esperado']],
  ['I-Q05','Evaluación y mejora','Explica cómo verificas que los participantes comprendieron y pueden aplicar lo aprendido. Describe una evidencia, la retroalimentación que brindaste y una mejora que realizaste al curso. Se sancionarán respuestas breves o limitadas a “sí/no”.',['Usa evidencia de aprendizaje o desempeño','Brinda retroalimentación específica','No identifica mejoras derivadas de la evaluación']]
];

const qp = [
  ['P-Q01','Cobertura del temario','¿El instructor cubrió el temario expuesto y en qué grado lo hizo? Describe temas atendidos, temas pendientes y profundidad observada. Se sancionarán respuestas breves o limitadas a “sí/no”.',['Cubrió el temario','No cubrió el temario','Lo cubrió en alto grado','No explica el grado de cobertura','Lo cubrió en bajo grado']],
  ['P-Q02','Claridad de explicación','Describe qué tan claras fueron las explicaciones del instructor. Incluye un concepto que haya facilitado o dificultado tu comprensión y cómo lo abordó. Se sancionarán respuestas breves o limitadas a “sí/no”.',['Explicaciones claras','Explicaciones confusas','Usó ejemplos pertinentes','Aclaró dudas','No aporta evidencia concreta']],
  ['P-Q03','Dominio técnico','Relata una situación del curso que demuestre el nivel de dominio del instructor sobre seguridad de aviación, operación aeroportuaria o factor humano. Se sancionarán respuestas breves o limitadas a “sí/no”.',['Demostró dominio técnico','Mostró vacíos o imprecisiones','Relacionó normativa y práctica','Respondió preguntas con fundamento','No describe una situación verificable']],
  ['P-Q04','Puntualidad y organización','Describe cómo manejó el instructor los horarios, las pausas, la secuencia de actividades y el cierre del curso, y cómo esto influyó en tu experiencia. Se sancionarán respuestas breves o limitadas a “sí/no”.',['Inició y terminó puntualmente','Presentó impuntualidad','Organizó bien la secuencia','Aprovechó adecuadamente el tiempo','No explica el efecto en la experiencia']],
  ['P-Q05','Participación e interacción','Explica cómo promovió el instructor la participación, el intercambio de experiencias y las preguntas del grupo. Incluye un momento específico. Se sancionarán respuestas breves o limitadas a “sí/no”.',['Promovió participación','Limitó la interacción','Escuchó experiencias del grupo','Respondió con respeto','No incluye un momento específico']],
  ['P-Q06','Aplicación práctica','Describe una actividad, ejercicio o caso que te haya permitido aplicar el contenido a tu trabajo aeroportuario y explica qué aprendiste. Se sancionarán respuestas breves o limitadas a “sí/no”.',['Incluyó práctica o caso aplicado','La actividad fue pertinente al trabajo','Permitió tomar decisiones','No hubo aplicación práctica suficiente','No explica el aprendizaje obtenido']],
  ['P-Q07','Cultura de seguridad','Explica cómo el instructor reforzó la cultura de seguridad, el reporte oportuno y la prevención de riesgos durante el curso. Incluye un ejemplo. Se sancionarán respuestas breves o limitadas a “sí/no”.',['Reforzó cultura de seguridad','Promovió reporte y prevención','Explicó consecuencias del incumplimiento','Trató la seguridad de forma superficial','No incluye ejemplo']],
  ['P-Q08','Factor humano','Describe cómo abordó el instructor factores como comunicación, fatiga, conciencia situacional, toma de decisiones o trabajo en equipo, y qué utilidad tuvo para ti. Se sancionarán respuestas breves o limitadas a “sí/no”.',['Abordó factores humanos relevantes','Relacionó factores con riesgos operacionales','Usó ejemplos comprensibles','El tratamiento fue superficial o confuso','No explica utilidad personal']],
  ['P-Q09','Adaptación al grupo','Relata cómo ajustó el instructor el ritmo, los ejemplos o las actividades ante las necesidades y distintos niveles de experiencia del grupo. Se sancionarán respuestas breves o limitadas a “sí/no”.',['Detectó necesidades del grupo','Ajustó ritmo o estrategia','Atendió distintos niveles de experiencia','Mantuvo una estrategia rígida','No describe el efecto del ajuste']],
  ['P-Q10','Retroalimentación y evaluación','Describe cómo evaluó el instructor tu aprendizaje y qué tan útil fue la retroalimentación recibida para corregir o mejorar tu desempeño. Se sancionarán respuestas breves o limitadas a “sí/no”.',['Evaluó comprensión o desempeño','Brindó retroalimentación útil','Explicó cómo mejorar','La evaluación fue insuficiente','No recibió o no describe retroalimentación']]
];

const axes = ['Puntualidad','Claridad','Dominio técnico','Interacción','Aplicación práctica','Adaptación','Cultura de seguridad','Evaluación y retroalimentación'];
const profiles = Array.from({length:20},(_,i)=>{
  const id=`I${String(i+1).padStart(3,'0')}`;
  const patterns=[
    [5,5,5,4,5,4,5,4],[3,5,5,5,4,5,5,4],[5,3,5,4,5,3,5,3],[2,5,4,5,4,4,5,4],
    [5,4,4,3,5,4,5,5],[4,4,5,4,3,3,5,4],[3,3,4,5,4,5,4,3],[5,5,4,3,3,4,4,5],
    [4,3,3,4,5,4,5,4],[2,4,5,3,5,3,4,3],[5,4,3,5,3,5,4,4],[3,5,4,4,5,3,3,5],
    [4,4,4,4,4,4,4,4],[5,5,5,5,5,5,5,5],[2,3,4,2,3,2,4,3],[4,2,5,3,4,3,5,2],
    [3,4,3,5,4,5,3,4],[5,3,4,2,5,4,4,5],[4,5,3,4,2,5,5,3],[3,2,3,4,4,3,3,4]
  ];
  const s=patterns[i];
  const strengths=axes.filter((_,j)=>s[j]>=5).join(', ') || axes.filter((_,j)=>s[j]>=4).slice(0,2).join(', ');
  const improve=axes.filter((_,j)=>s[j]<=2).join(', ') || axes.filter((_,j)=>s[j]===3).slice(0,2).join(', ');
  const style=i%4===0?'Analítico y estructurado':i%4===1?'Participativo y cercano':i%4===2?'Práctico y orientado a casos':'Técnico y reflexivo';
  return {id,s,strengths,improve,style};
});

const level = n => n>=5?'muy alto':n===4?'alto':n===3?'medio':n===2?'bajo':'muy bajo';
const yes = b => b?'Cubre':'No cubre';
const words = s => s.trim().split(/\s+/).length;

function instructorAnswer(profile,q,variant){
  const s=profile.s, id=profile.id;
  const cases=[
    `He participado en la revisión de un programa de capacitación para personal de plataforma, donde adapté escenarios de incursión, comunicación y control de FOD a las funciones reales de los asistentes. Mi responsabilidad fue integrar el caso, facilitar el análisis y comparar las decisiones del grupo con los procedimientos. El resultado fue una discusión más precisa y una lista de acciones que incorporé en la siguiente edición del curso.`,
    `Mantengo una rutina de actualización que combina revisión de circulares, procedimientos locales, reportes de incidentes y reuniones con personal operativo. Recientemente incorporé un cambio de procedimiento en un ejercicio de toma de decisiones; primero expliqué su fundamento, después el grupo resolvió un caso y finalmente contrastamos las respuestas con el procedimiento vigente.`,
    `En un grupo con supervisores experimentados y personal de nuevo ingreso detecté ritmos distintos durante el primer ejercicio. Organicé equipos mixtos, ofrecí una guía visual a quienes necesitaban estructura y añadí preguntas de mayor complejidad para los más avanzados. El grupo completó el caso con mejores argumentos y redujo errores en la segunda práctica.`,
    `Utilicé un caso simulado de ingreso no autorizado a un área restringida combinado con presión de tiempo y comunicación incompleta. Pedí reconstruir la secuencia, identificar barreras fallidas y proponer decisiones seguras. El aprendizaje buscado fue reconocer que la prevención depende tanto del procedimiento como de la conciencia situacional y la comunicación entre áreas.`,
    `Verifico el aprendizaje mediante preguntas de explicación, observación de ejercicios y una resolución individual de caso. Registro los errores más frecuentes y doy retroalimentación indicando la decisión, el riesgo asociado y una alternativa correcta. Después de observar confusión en la transferencia de información, añadí una práctica breve con lista de verificación y comprobé su mejora en el cierre.`
  ];
  let a=cases[q];
  if ((q===0 && s[4]<=3) || (q===2 && s[5]<=2) || (q===4 && s[7]<=2)) a += ` Reconozco que esta parte de mi práctica todavía es irregular: ${q===0?'he colaborado más en ajustes internos que en proyectos completos':q===2?'el ajuste se realizó tarde y no medí de forma suficiente su efecto':'la retroalimentación fue general y aún debo documentar mejor las mejoras'}.`;
  else a += ` En mi autoevaluación, el nivel alcanzado fue ${level((s[q===2?5:q===4?7:2]+s[4])/2)} y tengo evidencia en materiales, ejercicios y observaciones del grupo.`;
  return a.replace('Recientemente', variant%2?'En la última actualización':'Recientemente').replace('El grupo', variant%3===0?'Las personas participantes':'El grupo');
}

const themeByQ=[2,1,2,0,3,4,6,6,5,7];
function participantAnswer(profile,q,v){
  const s=profile.s, score=s[themeByQ[q]];
  const high=score>=4, low=score<=2;
  const intros=[`Durante el curso`, `En la sesión que tomé`, `A lo largo de la capacitación`, `En los ejercicios y explicaciones`, `Desde el inicio hasta el cierre`];
  const evidence=[
    high?`cubrió los temas previstos y profundizó en los puntos que generaron más preguntas. Explicó la relación entre procedimientos, riesgos y decisiones, y el cierre permitió recuperar lo aprendido.`:low?`dejó algunos puntos del temario con una explicación apresurada. Alcanzó a mencionar los procedimientos, pero faltó profundidad y el cierre no recuperó todos los temas pendientes.`:`atendió la mayor parte del temario, aunque algunos temas quedaron con profundidad desigual. La secuencia general fue comprensible y el cierre ayudó a ubicar lo esencial.`,
    high?`las explicaciones fueron ordenadas y utilizó un ejemplo operativo para convertir un concepto complejo en una decisión concreta. Cuando surgieron dudas, reformuló la idea y comprobó que el grupo la entendiera.`:low?`varias explicaciones fueron densas y el ejemplo llegó después de que el grupo ya mostraba confusión. Respondió las preguntas, pero no siempre verificó si la aclaración había sido suficiente.`:`la mayoría de las explicaciones fueron claras, aunque un concepto necesitó una segunda explicación. El ejemplo práctico ayudó y las dudas principales se atendieron con respeto.`,
    high?`demostró dominio técnico al analizar un escenario y justificar cada respuesta con el procedimiento y sus consecuencias operacionales. Respondió preguntas de seguimiento sin perder precisión y distinguió claramente una recomendación de un requisito.`:low?`mostró conocimiento general, pero en una pregunta específica dio una respuesta imprecisa y tuvo que corregirla después. La relación entre norma y práctica quedó parcialmente explicada.`:`mostró un dominio adecuado al resolver el caso y relacionarlo con la práctica. En una pregunta muy específica prefirió verificar el dato, y posteriormente dio una respuesta fundamentada.`,
    high?`respetó el inicio, las pausas y el cierre, y presentó las actividades en una secuencia lógica. El buen uso del tiempo permitió practicar sin apresurar la retroalimentación.`:low?`inició con retraso y tuvo que reducir una actividad para cumplir el cierre. La secuencia se entendió, pero la presión de tiempo limitó la discusión final.`:`hubo una variación menor en el horario, pero reorganizó las actividades sin perder los contenidos centrales. La experiencia se mantuvo ordenada, aunque el cierre fue más breve.`,
    high?`promovió preguntas y pidió comparar experiencias entre áreas. En un momento específico retomó el comentario de un participante, lo conectó con el tema y abrió una discusión respetuosa que enriqueció el caso.`:low?`la interacción fue limitada porque predominó la exposición. Hubo un espacio corto para preguntas, pero varias experiencias del grupo no se retomaron ni se conectaron con el contenido.`:`invitó a participar y escuchó varias experiencias. La discusión fue útil, aunque algunas intervenciones se cerraron rápido para mantener el avance del programa.`,
    high?`incluyó un caso cercano al trabajo aeroportuario en el que tuvimos que identificar riesgos, priorizar acciones y justificar una decisión. Aprendí a usar el procedimiento sin perder de vista la comunicación y las condiciones reales.`:low?`la actividad práctica fue breve y se pareció más a una revisión teórica. Pude identificar el procedimiento, pero faltó tomar decisiones y analizar las consecuencias en una situación realista.`:`incluyó un ejercicio pertinente que permitió relacionar el contenido con el puesto. La práctica ayudó a ordenar los pasos, aunque habría sido útil contar con una segunda ronda para comparar decisiones.`,
    high?`reforzó que la seguridad depende del reporte oportuno, la prevención y el aprendizaje de las desviaciones. Usó un ejemplo de condición insegura para mostrar cómo una omisión pequeña puede acumularse y afectar la operación.`:low?`mencionó la cultura de seguridad y el reporte, pero el tratamiento fue superficial. No desarrolló un ejemplo suficiente para entender cómo actuar ante una condición insegura.`:`explicó la importancia del reporte y la prevención con un ejemplo sencillo. La relación con las consecuencias operacionales fue clara, aunque pudo profundizar en el seguimiento posterior al reporte.`,
    high?`abordó comunicación, fatiga y conciencia situacional mediante un caso de relevo de turno. El ejemplo mostró cómo se combinan los factores y me ayudó a identificar acciones que puedo aplicar en mi equipo.`:low?`presentó los conceptos de factor humano de forma rápida y con pocos ejemplos. Entendí las definiciones generales, pero me costó traducirlas a decisiones concretas de mi puesto.`:`relacionó comunicación y toma de decisiones con un caso comprensible. La utilidad fue clara para el trabajo diario, aunque la fatiga se revisó con menos profundidad.`,
    high?`observó que el grupo tenía niveles distintos y ajustó el ritmo, formó equipos mixtos y cambió algunos ejemplos. El ajuste permitió que quienes tenían menos experiencia participaran sin frenar a quienes ya dominaban el tema.`:low?`mantuvo el mismo ritmo pese a que varias personas solicitaron otra explicación. La estrategia rígida hizo que parte del grupo se quedara atrás durante el ejercicio.`:`hizo un ajuste de ritmo y añadió una explicación breve cuando detectó dudas. El cambio ayudó, aunque no todas las diferencias de experiencia se atendieron por completo.`,
    high?`evaluó mediante preguntas, observación del ejercicio y revisión de la decisión final. La retroalimentación señaló qué hice bien, qué riesgo no consideré y cómo mejorar el orden de mis acciones.`:low?`la evaluación se limitó a preguntas generales y la retroalimentación fue breve. Supe si la respuesta era correcta, pero no recibí una explicación suficiente sobre cómo mejorar mi desempeño.`:`utilizó un ejercicio y preguntas de cierre para comprobar la comprensión. La retroalimentación fue útil en los errores principales, aunque pudo ser más específica para cada participante.`
  ];
  return `${intros[v%intros.length]}, ${evidence[q]} ${v%2===0?'Esto influyó directamente en mi confianza para aplicar el contenido en el trabajo.':'La experiencia me permitió reconocer una acción concreta que debo reforzar en mi función.'}`;
}

function setupSheet(name,title,lastCol){
  const sh=wb.worksheets.add(name); sh.showGridLines=false;
  sh.getRange(`A1:${lastCol}1`).format.rowHeight=15;
  sh.getRange(`B2:${lastCol}2`).format.borders={bottom:{style:'thin',color:COLORS.mid}};
  sh.getRange('A2').values=[['x']]; sh.getRange('A2').format.font={name:font,size:8,color:'#B7C7D3'};
  sh.getRange('B2').values=[[title]]; sh.getRange('B2').format.font={name:font,size:14,bold:true,color:COLORS.dark};
  sh.getRange('B3').values=[[name]]; sh.getRange('B3').format.font={name:font,size:10,italic:true,color:COLORS.mid};
  sh.getRange('A:A').format.columnWidth=2.83203125;
  sh.getRange(`B2:${lastCol}3`).format.verticalAlignment='center';
  return sh;
}
function styleTable(sh,range,headerRange){
  sh.getRange(range).format.font={name:font,size:10,color:COLORS.text};
  sh.getRange(range).format.verticalAlignment='center';
  sh.getRange(headerRange).format={fill:COLORS.dark,font:{name:font,size:10,bold:true,color:'#FFFFFF'},horizontalAlignment:'center',verticalAlignment:'center',wrapText:true,borders:{bottom:{style:'thin',color:'#FFFFFF'}}};
}

const si=setupSheet('Preguntas instructores','Preguntas abiertas dirigidas a instructores','H');
si.getRange('B5:H5').values=[['ID','Eje','Pregunta abierta','Punto 1','Punto 2','Punto 3','Uso del evaluador']];
si.getRange('B6:H10').values=qi.map(x=>[x[0],x[1],x[2],...x[3],'Marcar Cubre o No cubre con base en evidencia explícita de la respuesta.']);
styleTable(si,'B5:H10','B5:H5'); si.getRange('D6:G10').format.fill=COLORS.header; si.getRange('B6:H10').format.wrapText=true;
si.getRange('B:B').format.columnWidth=12; si.getRange('C:C').format.columnWidth=22; si.getRange('D:D').format.columnWidth=58; si.getRange('E:G').format.columnWidth=30; si.getRange('H:H').format.columnWidth=34;
si.getRange('B6:H10').format.autofitRows(); si.freezePanes.freezeRows(5);

const sp=setupSheet('Preguntas participantes','Preguntas abiertas dirigidas a participantes','J');
sp.getRange('B5:J5').values=[['ID','Eje','Pregunta abierta','Punto 1','Punto 2','Punto 3','Punto 4','Punto 5','Uso del evaluador']];
sp.getRange('B6:J15').values=qp.map(x=>[x[0],x[1],x[2],...x[3],'Marcar Cubre o No cubre con base en evidencia explícita de la respuesta.']);
styleTable(sp,'B5:J15','B5:J5'); sp.getRange('D6:H15').format.fill=COLORS.header; sp.getRange('B6:J15').format.wrapText=true;
sp.getRange('B:B').format.columnWidth=12; sp.getRange('C:C').format.columnWidth=24; sp.getRange('D:D').format.columnWidth=58; sp.getRange('E:I').format.columnWidth=27; sp.getRange('J:J').format.columnWidth=34;
sp.getRange('B6:J15').format.autofitRows(); sp.freezePanes.freezeRows(5);

const sg=setupSheet('Perfiles instructores','Perfiles guía para simulación de desempeño','N');
sg.getRange('B5:N5').values=[['Instructor','Estilo predominante',...axes,'Fortalezas previstas','Áreas por mejorar','Escala']];
sg.getRange('B6:N25').values=profiles.map(p=>[p.id,p.style,...p.s,p.strengths,p.improve,'1 muy bajo, 5 muy alto']);
styleTable(sg,'B5:N25','B5:N5'); sg.getRange('D6:K25').format.horizontalAlignment='center'; sg.getRange('D6:K25').format.numberFormat='0'; sg.getRange('B6:N25').format.wrapText=true;
sg.getRange('B:B').format.columnWidth=12; sg.getRange('C:C').format.columnWidth=28; sg.getRange('D:K').format.columnWidth=16; sg.getRange('L:M').format.columnWidth=34; sg.getRange('N:N').format.columnWidth=22;
sg.getRange('B6:N25').format.autofitRows(); sg.freezePanes.freezeRows(5); sg.freezePanes.freezeColumns(2);

const sir=setupSheet('Respuestas instructores','Respuestas abiertas de instructores y checklist','N');
sir.getRange('B5:N5').values=[['Registro','Instructor','Pregunta','Eje','Respuesta abierta','Palabras','Validación','Punto 1','Marca 1','Punto 2','Marca 2','Punto 3','Marca 3']];
let ir=[]; let rid=1;
for(const p of profiles) for(let q=0;q<qi.length;q++){
  const ans=instructorAnswer(p,q,(rid+q)%5); const sc=p.s;
  const marks=q===0?[true,false,true]:q===1?[true,false,true]:q===2?[true,true,sc[5]<=2]:q===3?[true,true,false]:[true,true,sc[7]<=2];
  ir.push([`RI${String(rid++).padStart(3,'0')}`,p.id,qi[q][0],qi[q][1],ans,words(ans),'Adecuada',qi[q][3][0],yes(marks[0]),qi[q][3][1],yes(marks[1]),qi[q][3][2],yes(marks[2])]);
}
sir.getRange(`B6:N${5+ir.length}`).values=ir; styleTable(sir,`B5:N${5+ir.length}`,'B5:N5'); sir.getRange(`F6:F${5+ir.length}`).format.numberFormat='0'; sir.getRange(`G6:G${5+ir.length}`).format.fill=COLORS.green; sir.getRange(`I6:I${5+ir.length}`).format.fill=COLORS.header; sir.getRange(`K6:K${5+ir.length}`).format.fill=COLORS.header; sir.getRange(`M6:M${5+ir.length}`).format.fill=COLORS.header;
sir.getRange(`B6:N${5+ir.length}`).format.wrapText=true; ['B','C','D','F','G','I','K','M'].forEach(c=>sir.getRange(`${c}:${c}`).format.columnWidth=14); sir.getRange('E:E').format.columnWidth=24; sir.getRange('F:F').format.columnWidth=72; ['H','J','L'].forEach(c=>sir.getRange(`${c}:${c}`).format.columnWidth=30); sir.getRange(`B6:N${5+ir.length}`).format.autofitRows(); sir.freezePanes.freezeRows(5); sir.freezePanes.freezeColumns(4);

const spr=setupSheet('Respuestas participantes','Respuestas abiertas de participantes y checklist','T');
spr.getRange('B5:T5').values=[['Registro','Participante','Instructor','Pregunta','Eje','Respuesta abierta','Palabras','Validación','Punto 1','Marca 1','Punto 2','Marca 2','Punto 3','Marca 3','Punto 4','Marca 4','Punto 5','Marca 5','Relación participante-instructor']];
let pr=[]; rid=1;
for(let pi=1;pi<=100;pi++){
  const p=profiles[Math.floor((pi-1)/5)]; const pid=`P${String(pi).padStart(3,'0')}`;
  for(let q=0;q<qp.length;q++){
    const ans=participantAnswer(p,q,(pi+q)%5), score=p.s[themeByQ[q]], high=score>=4, low=score<=2;
    const positivePatterns=[
      [!low,low,score>=5,false,low],
      [!low,low,true,!low,false],
      [!low,low,!low,!low,false],
      [!low,low,!low,!low,false],
      [!low,low,!low,!low,false],
      [!low,!low,!low,low,false],
      [!low,!low,!low,low,false],
      [!low,!low,!low,low,false],
      [!low,!low,!low,low,false],
      [!low,!low,!low,low,false]
    ];
    const mm=positivePatterns[q];
    pr.push([`RP${String(rid++).padStart(4,'0')}`,pid,p.id,qp[q][0],qp[q][1],ans,words(ans),'Adecuada',qp[q][3][0],yes(mm[0]),qp[q][3][1],yes(mm[1]),qp[q][3][2],yes(mm[2]),qp[q][3][3],yes(mm[3]),qp[q][3][4],yes(mm[4]),`${pid} evalúa a ${p.id}`]);
  }
}
spr.getRange(`B6:T${5+pr.length}`).values=pr; styleTable(spr,`B5:T${5+pr.length}`,'B5:T5'); spr.getRange(`H6:H${5+pr.length}`).format.fill=COLORS.green; ['J','L','N','P','R'].forEach(c=>spr.getRange(`${c}6:${c}${5+pr.length}`).format.fill=COLORS.header); spr.getRange(`B6:T${5+pr.length}`).format.wrapText=true;
['B','C','D','E','G','H','J','L','N','P','R'].forEach(c=>spr.getRange(`${c}:${c}`).format.columnWidth=14); spr.getRange('F:F').format.columnWidth=24; spr.getRange('G:G').format.columnWidth=72; ['I','K','M','O','Q'].forEach(c=>spr.getRange(`${c}:${c}`).format.columnWidth=29); spr.getRange('S:S').format.columnWidth=26; spr.getRange(`B6:T${5+pr.length}`).format.rowHeight=42; spr.freezePanes.freezeRows(5); spr.freezePanes.freezeColumns(5);

for(const sh of [si,sp,sg,sir,spr]) sh.tabColor=sh===sg?'#A5793F':COLORS.mid;
wb.worksheets.setActiveWorksheet('Preguntas instructores');
wb.recalculate();
const checks = {
  instructores: ir.length,
  participantes: pr.length,
  respuestasCortas: [...ir,...pr].filter(r=>r.includes('Adecuada') && r.some(v=>typeof v==='string' && /^Sí\.?$|^No\.?$/i.test(v))).length,
  minPalabrasInstructor: Math.min(...ir.map(r=>r[5])),
  minPalabrasParticipante: Math.min(...pr.map(r=>r[6]))
};
const file=await SpreadsheetFile.exportXlsx(wb); await file.save(outFile);
const previewRanges = {'Preguntas instructores':'A1:H10','Preguntas participantes':'A1:J15','Perfiles instructores':'A1:N25','Respuestas instructores':'A1:N16','Respuestas participantes':'A1:T16'};
for (const sheetName of Object.keys(previewRanges)) {
  const preview = await wb.render({sheetName, range:previewRanges[sheetName], scale:0.7, format:'png'});
  await fs.writeFile(`/tmp/${sheetName.replaceAll(' ','_')}.png`, new Uint8Array(await preview.arrayBuffer()));
}
console.log(JSON.stringify({outFile,checks}));
