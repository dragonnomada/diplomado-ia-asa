import fs from 'node:fs/promises';
import { Workbook, SpreadsheetFile } from '@oai/artifact-tool';

const wb=Workbook.create();
const outFile=`${process.cwd()}/Proyecto_2_Auditoria_combustible_2026.xlsx`;
const font='Helvetica Neue';
const C={dark:'#233B50',mid:'#336B87',pale:'#DDEBF2',neutral:'#F2F2F2',input:'#FFF2CC',green:'#E2F0D9',red:'#FCE4D6',text:'#1F2933'};
let seed=26012026;
const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const pick=a=>a[Math.floor(rnd()*a.length)];
const round=(n,d=2)=>Number(n.toFixed(d));
const id=(p,n,w=5)=>`${p}${String(n).padStart(w,'0')}`;
const monthDate=m=>new Date(Date.UTC(2026,m,1));
const dateInMonth=(m)=>new Date(Date.UTC(2026,m,1+Math.floor(rnd()*27)));
const datePlus=(d,n)=>new Date(d.getTime()+n*86400000);

const asaStations=['ACAPULCO','CANCÚN','GUADALAJARA','HERMOSILLO','MÉRIDA','MONTERREY','PUERTO VALLARTA','TIJUANA'];
const pemexStations=['TULA','SALAMANCA','CADEREYTA','MINATITLÁN'];
const products=[['TURBOSINA',24.80],['GASAVIÓN 100LL',31.60]];
const concepts=['COMBUSTIBLE','ALMACENAMIENTO','COMERCIALIZACIÓN','EXPENDIO','GASTO ADMINISTRATIVO'];
const clients=Array.from({length:30},(_,i)=>{
  const types=['AEROLÍNEA','AVIACIÓN GENERAL','CARGA','GOBIERNO','SERVICIOS AEROPORTUARIOS'];
  return [id('C',i+1,3),`Cliente aeronáutico ${String(i+1).padStart(2,'0')}`,types[i%types.length],asaStations[i%asaStations.length],i%7===0?'CLIENTE GENERAL':'CLIENTE ASA',`RFC${String(i+1).padStart(9,'0')}`,i%11===0?'INACTIVO':'ACTIVO'];
});

const remPemex=[], facPemex=[], recep=[], notes=[];
let rp=1,fp=1,rc=1,nc=1;
for(let m=0;m<12;m++) for(let j=0;j<20;j++){
  const folRem=id('RPE',rp++), folFac=id('FPE',fp++), folRec=id('REC',rc++);
  const fecha=dateInMonth(m), salida=pick(pemexStations), destino=pick(asaStations), [prod,base]=pick(products);
  const litersNat=Math.round(22000+rnd()*38000), temp=round(12+rnd()*22,1);
  const factor=round(1+(20-temp)*0.0008,6), litersNorm=round(litersNat*factor,2);
  const price=round(base+(m*0.08)+(rnd()-.5)*.65,4), amount=round(litersNorm*price,2);
  const transit=Math.floor(rnd()*3)+1, fRec=datePlus(fecha,transit);
  const anomaly=rnd()<.18, loss=anomaly?(0.003+rnd()*.009):(rnd()*.0025);
  const recNat=round(litersNat*(1-loss),2), recNorm=round(recNat*factor,2), diff=round(recNorm-litersNorm,2);
  const quality=rnd()<.025?'DESCARGA DENEGADA':'ACEPTADA';
  remPemex.push([folRem,monthDate(m),fecha,salida,destino,prod,litersNat,temp,factor,litersNorm,price,amount,folFac,quality]);
  facPemex.push([folFac,monthDate(m),fecha,folRem,'PEMEX',destino,prod,litersNorm,price,amount,rnd()<.97?'SI':'NO','EGRESO']);
  recep.push([folRec,monthDate(m),fRec,folRem,folFac,destino,prod,litersNat,recNat,litersNorm,recNorm,diff,round(diff/litersNorm,6),quality,quality==='ACEPTADA'?'DESCARGADA':'NO DESCARGADA']);
  if(diff<-80 && quality==='ACEPTADA') notes.push([id('NC',nc++),monthDate(m),datePlus(fRec,3),folRec,folFac,destino,prod,Math.abs(diff),price,round(Math.abs(diff)*price,2),'DIFERENCIA EN RECEPCIÓN','EMITIDA']);
}

const remVenta=[], pedidos=[], facAsa=[];
let rv=1,pe=1,fa=1;
for(let m=0;m<12;m++) for(let j=0;j<60;j++){
  const folRem=id('RSA',rv++), folPed=id('PED',pe++), folFac=id('FAS',fa++), fecha=dateInMonth(m);
  const customer=pick(clients.filter(x=>x[6]==='ACTIVO')), station=customer[3], [prod,base]=pick(products);
  const liters=Math.round(1500+rnd()*11500), anomaly=rnd()<.06;
  const invoiceLiters=round(liters*(anomaly?(0.985+rnd()*.03):1),2);
  const salePrice=round(base+5.5+m*.11+(rnd()-.5)*1.2,4);
  const concept=pick(concepts.slice(0,4)), amount=round(invoiceLiters*salePrice,2);
  const stamped=rnd()<.94?'SI':'NO';
  remVenta.push([folRem,monthDate(m),fecha,station,prod,customer[0],liters,salePrice,round(liters*salePrice,2),'SALIDA INVENTARIO']);
  pedidos.push([folPed,monthDate(m),fecha,folRem,customer[0],station,prod,concept,invoiceLiters,salePrice,amount,folFac,'FACTURADO']);
  facAsa.push([folFac,monthDate(m),datePlus(fecha,Math.floor(rnd()*3)),folPed,folRem,customer[0],station,prod,concept,invoiceLiters,salePrice,amount,stamped,'INGRESO']);
}

const sheet=(name,title,lastCol)=>{const s=wb.worksheets.add(name);s.showGridLines=false;s.getRange(`B2:${lastCol}2`).format.borders={bottom:{style:'thin',color:C.mid}};s.getRange('A2').values=[['x']];s.getRange('A2').format.font={name:font,size:8,color:'#B7C7D3'};s.getRange('B2').values=[[title]];s.getRange('B2').format.font={name:font,size:14,bold:true,color:C.dark};s.getRange('B3').values=[[name]];s.getRange('B3').format.font={name:font,size:10,italic:true,color:C.mid};s.getRange('A:A').format.columnWidth=2.83203125;s.tabColor=C.mid;return s};
const style=(s,range,header)=>{s.getRange(range).format.font={name:font,size:10,color:C.text};s.getRange(range).format.verticalAlignment='center';s.getRange(header).format={fill:C.dark,font:{name:font,size:10,bold:true,color:'#FFFFFF'},horizontalAlignment:'center',verticalAlignment:'center',wrapText:true,borders:{bottom:{style:'thin',color:'#FFFFFF'}}};};
const widths=(s,map)=>Object.entries(map).forEach(([c,w])=>s.getRange(`${c}:${c}`).format.columnWidth=w);
const dateFmt=(s,r)=>s.getRange(r).format.numberFormat='yyyy-mm-dd';
const moneyFmt=(s,r)=>s.getRange(r).format.numberFormat='$#,##0.00';
const numFmt=(s,r)=>s.getRange(r).format.numberFormat='#,##0.00';

const summary=sheet('Resumen mensual','Conciliación mensual de combustible 2026','S');
summary.getRange('B5:S5').values=[['Mes','Facturas compra','Litros facturados PEMEX','Importe facturado PEMEX','Recepciones','Litros naturales recibidos','Litros 20° recibidos','Diferencia contra compra','Notas de crédito','Importe notas de crédito','Facturas venta','Litros facturados ASA','Importe facturado ASA','Salidas inventario','Diferencia factura vs salida','Inventario inicial 20°','Inventario final 20°','Estado conciliación']];
summary.getRange('B6:B17').values=Array.from({length:12},(_,m)=>[monthDate(m)]);dateFmt(summary,'B6:B17');
for(let r=6;r<=17;r++){
  summary.getRange(`C${r}`).formulas=[[`=COUNTIFS('Facturas PEMEX'!$C$6:$C$245,$B${r})`]];
  summary.getRange(`D${r}`).formulas=[[`=SUMIFS('Facturas PEMEX'!$I$6:$I$245,'Facturas PEMEX'!$C$6:$C$245,$B${r})`]];
  summary.getRange(`E${r}`).formulas=[[`=SUMIFS('Facturas PEMEX'!$K$6:$K$245,'Facturas PEMEX'!$C$6:$C$245,$B${r})`]];
  summary.getRange(`F${r}`).formulas=[[`=COUNTIFS('Recepciones ASA'!$C$6:$C$245,$B${r})`]];
  summary.getRange(`G${r}`).formulas=[[`=SUMIFS('Recepciones ASA'!$J$6:$J$245,'Recepciones ASA'!$C$6:$C$245,$B${r})`]];
  summary.getRange(`H${r}`).formulas=[[`=SUMIFS('Recepciones ASA'!$L$6:$L$245,'Recepciones ASA'!$C$6:$C$245,$B${r})`]];
  summary.getRange(`I${r}`).formulas=[[`=H${r}-D${r}`]];
  summary.getRange(`J${r}`).formulas=[[`=COUNTIFS('Notas crédito'!$C$6:$C$245,$B${r})`]];
  summary.getRange(`K${r}`).formulas=[[`=SUMIFS('Notas crédito'!$K$6:$K$245,'Notas crédito'!$C$6:$C$245,$B${r})`]];
  summary.getRange(`L${r}`).formulas=[[`=COUNTIFS('Facturas ASA'!$C$6:$C$725,$B${r},'Facturas ASA'!$N$6:$N$725,"SI")`]];
  summary.getRange(`M${r}`).formulas=[[`=SUMIFS('Facturas ASA'!$K$6:$K$725,'Facturas ASA'!$C$6:$C$725,$B${r},'Facturas ASA'!$N$6:$N$725,"SI")`]];
  summary.getRange(`N${r}`).formulas=[[`=SUMIFS('Facturas ASA'!$M$6:$M$725,'Facturas ASA'!$C$6:$C$725,$B${r},'Facturas ASA'!$N$6:$N$725,"SI")`]];
  summary.getRange(`O${r}`).formulas=[[`=SUMIFS('Remisiones venta'!$H$6:$H$725,'Remisiones venta'!$C$6:$C$725,$B${r})`]];
  summary.getRange(`P${r}`).formulas=[[`=M${r}-O${r}`]];
  summary.getRange(`Q${r}`).formulas=[[r===6?'=500000':`=R${r-1}`]];
  summary.getRange(`R${r}`).formulas=[[`=Q${r}+H${r}-O${r}`]];
  summary.getRange(`S${r}`).formulas=[[`=IF(ABS(I${r})>1000,"REVISAR RECEPCIÓN",IF(ABS(P${r})>500,"REVISAR VENTA","CONCILIADO"))`]];
}
summary.getRange('B18').values=[['Total 2026']];
for(const c of ['C','D','E','F','G','H','I','J','K','L','M','N','O','P']) summary.getRange(`${c}18`).formulas=[[`=SUM(${c}6:${c}17)`]];
summary.getRange('Q18').formulas=[['=Q6']];summary.getRange('R18').formulas=[['=R17']];summary.getRange('S18').values=[['Cierre anual']];
style(summary,'B5:S18','B5:S5');summary.getRange('B18:S18').format={fill:C.pale,font:{name:font,size:10,bold:true,color:C.dark},borders:{top:{style:'thin',color:C.dark}}};
numFmt(summary,'D6:D18');moneyFmt(summary,'E6:E18');numFmt(summary,'G6:I18');moneyFmt(summary,'K6:K18');numFmt(summary,'M6:M18');moneyFmt(summary,'N6:N18');numFmt(summary,'O6:R18');
summary.getRange('S6:S17').conditionalFormats.addCustom('=$S6="REVISAR RECEPCIÓN"',{fill:'#FCE4D6',font:{bold:true,color:'#9C0006'}});summary.getRange('S6:S17').conditionalFormats.addCustom('=$S6="REVISAR VENTA"',{fill:'#FFF2CC',font:{bold:true,color:'#9C6500'}});summary.getRange('S6:S17').conditionalFormats.addCustom('=$S6="CONCILIADO"',{fill:'#E2F0D9',font:{color:'#006100'}});
widths(summary,{B:13,C:14,D:19,E:19,F:13,G:20,H:18,I:19,J:14,K:18,L:14,M:18,N:18,O:18,P:20,Q:18,R:18,S:22});summary.freezePanes.freezeRows(5);summary.freezePanes.freezeColumns(2);

const cat=sheet('Catálogos','Catálogos operativos y reglas','H');
cat.getRange('B5:H5').values=[['Tipo','Código','Nombre','Descripción','Unidad','Regla de auditoría','Vigencia']];
const catRows=[];asaStations.forEach((x,i)=>catRows.push(['ESTACIÓN ASA',id('ASA',i+1,2),x,'Estación receptora y expendedora','N/A','Conciliar entradas, salidas e inventario','2026']));pemexStations.forEach((x,i)=>catRows.push(['ESTACIÓN PEMEX',id('EPE',i+1,2),x,'Terminal de origen del combustible','N/A','Vincular remisión y factura PEMEX','2026']));products.forEach((x,i)=>catRows.push(['PRODUCTO',id('PRO',i+1,2),x[0],'Combustible de aviación','LITROS','Comparar litros naturales y normalizados a 20°','2026']));concepts.forEach((x,i)=>catRows.push(['CONCEPTO',id('CON',i+1,2),x,'Concepto de pedido o factura','MXN','Vincular pedido, remisión y factura','2026']));
cat.getRange(`B6:H${5+catRows.length}`).values=catRows;style(cat,`B5:H${5+catRows.length}`,'B5:H5');widths(cat,{B:20,C:12,D:24,E:40,F:14,G:48,H:12});cat.getRange(`B6:H${5+catRows.length}`).format.wrapText=true;cat.freezePanes.freezeRows(5);

const cli=sheet('Clientes','Maestro de clientes ASA','H');cli.getRange('B5:H5').values=[['Cliente','Razón social','Segmento','Estación','Clasificación','RFC sintético','Estado']];cli.getRange('B6:H35').values=clients;style(cli,'B5:H35','B5:H5');widths(cli,{B:12,C:28,D:26,E:22,F:20,G:20,H:12});cli.freezePanes.freezeRows(5);

function rawSheet(name,title,headers,rows,lastCol,widthMap,dateCols,moneyCols,numCols,tableName){const s=sheet(name,title,lastCol);s.getRange(`B5:${lastCol}5`).values=[headers];s.getRange(`B6:${lastCol}${5+rows.length}`).values=rows;style(s,`B5:${lastCol}${5+rows.length}`,`B5:${lastCol}5`);s.getRange(`B5:${lastCol}${5+rows.length}`).format.rowHeight=14;widths(s,widthMap);dateCols.forEach(c=>dateFmt(s,`${c}6:${c}${5+rows.length}`));moneyCols.forEach(c=>moneyFmt(s,`${c}6:${c}${5+rows.length}`));numCols.forEach(c=>numFmt(s,`${c}6:${c}${5+rows.length}`));s.freezePanes.freezeRows(5);s.freezePanes.freezeColumns(2);const t=s.tables.add(`B5:${lastCol}${5+rows.length}`,true,tableName);t.style='TableStyleMedium2';t.showBandedRows=true;return s;}
rawSheet('Remisiones PEMEX','Remisiones de salida PEMEX',['Remisión','Mes','Fecha salida','Estación PEMEX','Estación ASA','Producto','Litros naturales','Temperatura °C','Factor a 20°','Litros 20°','Precio unitario','Importe','Factura PEMEX','Calidad'],remPemex,'O',{B:14,C:12,D:13,E:20,F:20,G:20,H:18,I:14,J:14,K:18,L:16,M:18,N:16,O:16},['C','D'],['L','M'],['H','I','J','K'],'TblRemPemex');
rawSheet('Facturas PEMEX','Facturas de compra PEMEX',['Factura PEMEX','Mes','Fecha factura','Remisión','Proveedor','Estación ASA','Producto','Litros facturados 20°','Precio unitario','Importe','Timbrada','Flujo'],facPemex,'M',{B:16,C:12,D:13,E:14,F:16,G:20,H:20,I:20,J:16,K:18,L:12,M:12},['C','D'],['J','K'],['I'],'TblFacPemex');
rawSheet('Recepciones ASA','Recepciones, mediciones y diferencias ASA',['Recepción','Mes','Fecha recepción','Remisión PEMEX','Factura PEMEX','Estación ASA','Producto','Litros enviados natural','Litros recibidos natural','Litros enviados 20°','Litros recibidos 20°','Diferencia 20°','Diferencia %','Calidad','Resultado descarga'],recep,'P',{B:14,C:12,D:14,E:16,F:16,G:20,H:20,I:20,J:20,K:18,L:18,M:16,N:14,O:16,P:18},['C','D'],[],['I','J','K','L','M','N'],'TblRecepciones');
const recSheet=wb.worksheets.getItem('Recepciones ASA');recSheet.getRange('N6:N245').format.numberFormat='0.000%';
rawSheet('Notas crédito','Notas de crédito por diferencias de recepción',['Nota crédito','Mes','Fecha','Recepción','Factura PEMEX','Estación ASA','Producto','Litros reclamados','Precio unitario','Importe','Motivo','Estado'],notes,'M',{B:15,C:12,D:13,E:14,F:16,G:20,H:20,I:18,J:16,K:18,L:28,M:14},['C','D'],['J','K'],['I'],'TblNotasCredito');
rawSheet('Remisiones venta','Remisiones SIAMCO y salidas de inventario',['Remisión ASA','Mes','Fecha','Estación ASA','Producto','Cliente','Litros salida','Precio referencia','Importe referencia','Movimiento'],remVenta,'K',{B:15,C:12,D:13,E:20,F:20,G:12,H:18,I:17,J:19,K:20},['C','D'],['I','J'],['H'],'TblRemVenta');
rawSheet('Pedidos ERP','Pedidos ERP vinculados a remisiones y facturas',['Pedido','Mes','Fecha','Remisión ASA','Cliente','Estación ASA','Producto','Concepto','Cantidad facturada','Precio unitario','Importe','Factura ASA','Estado'],pedidos,'N',{B:14,C:12,D:13,E:15,F:12,G:20,H:20,I:24,J:18,K:16,L:18,M:15,N:14},['C','D'],['K','L'],['J'],'TblPedidos');
rawSheet('Facturas ASA','Facturas de venta ASA',['Factura ASA','Mes','Fecha','Pedido','Remisión ASA','Cliente','Estación ASA','Producto','Concepto','Litros facturados','Precio unitario','Importe','Timbrada','Flujo'],facAsa,'O',{B:15,C:12,D:13,E:14,F:15,G:12,H:20,I:20,J:24,K:18,L:16,M:18,N:12,O:12},['C','D'],['L','M'],['K'],'TblFacturasAsa');

const sem=sheet('Semántica SOAR','Estructura semántica para consulta MCP y RAG','J');
sem.getRange('B5:F5').values=[['ID','Sujeto','Verbo','Predicado','Fuente de evidencia']];
const triples=[
['T001','ESTACIÓN ASA','recibe','ESTACIÓN PEMEX bajo REMISIÓN PEMEX','Remisiones PEMEX y Recepciones ASA'],
['T002','ESTACIÓN ASA','verificaCalidad','REMISIÓN PEMEX mediante medición y dictamen','Recepciones ASA'],
['T003','ESTACIÓN ASA','aceptaDescarga','RECEPCIÓN ASA con calidad aceptada','Recepciones ASA'],
['T004','ESTACIÓN ASA','deniegaDescarga','RECEPCIÓN ASA con calidad rechazada','Recepciones ASA'],
['T005','MEDICIÓN ASA','calcula','DIFERENCIA DE LITROS A 20°','Recepciones ASA'],
['T006','NOTA CRÉDITO PEMEX','compensa','DIFERENCIA NEGATIVA EN RECEPCIÓN','Notas crédito'],
['T007','REMISIÓN SIAMCO ASA','genera','SALIDA DE INVENTARIO POR CLIENTE Y PRODUCTO','Remisiones venta'],
['T008','PEDIDO ERP ASA','vincula','REMISIÓN ASA CON FACTURA ASA','Pedidos ERP'],
['T009','FACTURA ASA','documenta','INGRESO POR VENTA DE COMBUSTIBLE','Facturas ASA'],
['T010','RESUMEN MENSUAL','concilia','FACTURAS, RECEPCIONES, INVENTARIO Y VENTAS','Resumen mensual']];
sem.getRange('B6:F15').values=triples;style(sem,'B5:F15','B5:F5');widths(sem,{B:10,C:26,D:22,E:56,F:34});sem.getRange('B6:F15').format.wrapText=true;
sem.getRange('B18:J18').values=[['Operador SOAR','Estado de entrada','Acción','Resultado','Hoja primaria','Campo de unión','Pregunta de ejemplo','Métrica devuelta','Uso de auditoría']];
const soar=[
['operadorRecuperarRemisión','Recepción ASA','Buscar remisión por folio','Remisión PEMEX','Recepciones ASA','Remisión PEMEX','¿Qué remisión originó esta recepción?','Litros enviados y factura','Trazabilidad'],
['operadorConsultarFacturas','Mes, estación, producto','Filtrar facturas','Facturas del periodo','Facturas PEMEX / ASA','Mes y estación','¿Cuánto se facturó en marzo en Cancún?','Número, litros e importe','Compras o ventas'],
['operadorConsultarRecepciones','Facturas PEMEX','Vincular remisiones y mediciones','Recepciones reales','Recepciones ASA','Factura PEMEX','¿Qué litros se recibieron realmente?','Litros naturales y 20°','Recepción'],
['operadorCalcularDiferencia','Factura y recepción','Restar litros recibidos a facturados','Diferencia volumétrica','Resumen mensual','Mes','¿Qué diferencia existe contra compra?','Litros y porcentaje','Alerta'],
['operadorConciliarVenta','Factura ASA y remisión','Comparar litros facturados y salidos','Diferencia de venta','Resumen mensual','Mes','¿Coincide lo vendido con inventario?','Litros discrepantes','Alerta']];
sem.getRange('B19:J23').values=soar;style(sem,'B18:J23','B18:J18');widths(sem,{B:30,C:26,D:28,E:28,F:24,G:26,H:22,I:44,J:20});sem.getRange('B19:J23').format.wrapText=true;sem.getRange('B18:J23').format.autofitRows();sem.freezePanes.freezeRows(5);

wb.worksheets.setActiveWorksheet('Resumen mensual');
wb.recalculate();
const check=await wb.inspect({kind:'table',range:'Resumen mensual!B5:S18',include:'values,formulas',tableMaxRows:20,tableMaxCols:20,maxChars:12000});
console.log(check.ndjson);
const errors=await wb.inspect({kind:'match',searchTerm:'#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A|#NUM!|#NULL!|#SPILL!|#CALC!',options:{useRegex:true,maxResults:100},summary:'errores finales'});console.log(errors.ndjson);
const preview=await wb.render({sheetName:'Resumen mensual',range:'A1:S18',scale:0.9,format:'png'});await fs.writeFile('/tmp/auditoria_resumen.png',new Uint8Array(await preview.arrayBuffer()));
const previewRanges={
  'Catálogos':'A1:H18','Clientes':'A1:H16','Remisiones PEMEX':'A1:O14','Facturas PEMEX':'A1:M14',
  'Recepciones ASA':'A1:P14','Notas crédito':'A1:M14','Remisiones venta':'A1:K14','Pedidos ERP':'A1:N14',
  'Facturas ASA':'A1:O14','Semántica SOAR':'A1:J23'
};
for(const [sheetName,range] of Object.entries(previewRanges)){
  const p=await wb.render({sheetName,range,scale:0.65,format:'png'});
  await fs.writeFile(`/tmp/auditoria_${sheetName.replaceAll(' ','_')}.png`,new Uint8Array(await p.arrayBuffer()));
}
const x=await SpreadsheetFile.exportXlsx(wb);await x.save(outFile);
console.log(JSON.stringify({outFile,counts:{clientes:clients.length,remisionesPemex:remPemex.length,facturasPemex:facPemex.length,recepciones:recep.length,notasCredito:notes.length,remisionesVenta:remVenta.length,pedidos:pedidos.length,facturasAsa:facAsa.length}}));
