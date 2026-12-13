/* MOwlSINT White Lightning browser app: source files only in JS memory. */
(() => {
'use strict';
const C=window.WLCore,I=window.WLIngest,F=window.WLFiles,E=window.WLEdit,WD=window.WLDrop;const $=id=>document.getElementById(id);const state={items:[],files:0,errors:[],duplicates:0,editUndo:[]};
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const size=n=>n>=1048576?(n/1048576).toFixed(1)+' MB':(n/1024).toFixed(1)+' KB';
function note(m,err=false){const el=$('log');el.textContent=(err?'⚠ ':'✓ ')+m;el.classList.toggle('error',err);}
function addResult(result){
 state.items.push(...result.items);
 state.errors.push(...result.warnings);
 if(result.notice)state.errors.push(result.notice);
 return result.items.length;
}
function importText(text,filename='Manueller Text',meta={}){
 try{return addResult(I.parseText(text,filename,{...meta,analyst_entry:meta.source_name||null,imported_at:new Date().toISOString()}));}
 catch(error){state.errors.push(filename+': '+error.message);return 0;}
}
async function importFiles(files){
 if(!files.length)return;
 let count=0, failed=0;
 for(const f of files){
  try{
   note('Lese '+f.name+' ('+size(f.size)+') …');
   count+=addResult(await F.readFile(f,{imported_at:new Date().toISOString()}));
   state.files++;
  }catch(error){state.errors.push(f.name+': '+error.message);failed++;}
 }
 state.editUndo=[];dedupe();render();
 note(count+' Rohdatenblöcke geladen · '+state.items.length+' nach Dublettenabgleich · '+failed+' Fehler',!!failed);
}
function dedupe(){const r=C.mergeIdenticals(state.items);state.items=r.items;state.duplicates+=r.duplicates;}
function rememberEdit(){state.editUndo.push(JSON.stringify(state.items));if(state.editUndo.length>8)state.editUndo.shift();}
function dateEditor(label,obj,idx,key){const status=obj?.status||'unknown',v=obj?.value||'';return `<label>${label}<input type="date" data-i="${idx}" data-key="${key}" value="${escape(v)}" aria-label="${escape(label)}"/><small>${status==='partial'?'Unvollständige Datumsangabe':status==='ambiguous'?'Mehrere mögliche Daten':status==='unverified'?'Datum ohne sicheren Bezug':v?(obj.review_required?'Automatisch erkannt · prüfen':'Gesetzt / aus Meldung'):'Unbekannt · Platzhalter bleibt erhalten'}</small></label>`;}
function languageSelect(it,i){const choices=[['de','Deutsch'],['en','Englisch'],['gemischt','Gemischt'],['unbestimmt','Nicht ermittelt']];return `<label>Originalsprache (bei Bedarf korrigieren)<select data-i="${i}" data-field="original_language">${choices.map(([v,n])=>`<option value="${v}" ${it.original_language===v?'selected':''}>${n}</option>`).join('')}</select></label>`;}
function card(it,i){const translation=it.translation_de||{};
 const mergeTargets=state.items.map((other,j)=>E.canMerge(it,other)?`<option value="${j}">${escape(other.id)} · ${escape(other.title.slice(0,85))}${other.source_page?' · S. '+other.source_page:''}</option>`:'').filter(Boolean).join('');
 return `<article class="item" data-item="${i}"><div class="item-header"><div><strong class="item-index">${escape(it.id)} · ${it.original_language==='en'?'EN':it.original_language==='de'?'DE':'SPRACHE PRÜFEN'}</strong><h3>${escape(it.title)}</h3><p class="source">${escape(it.source_file||'Manuelle Eingabe')}${it.source_page?' · Seite '+it.source_page+(it.source_page_end&&it.source_page_end!==it.source_page?'–'+it.source_page_end:''):''}${it.parent_file?' · Anhang aus '+escape(it.parent_file):''}${it.source_section?' · '+escape(it.source_section):''} · ${escape(it.source_type)}${it.record_kind==='document_context'?' · Dokumentkontext':it.record_kind==='technical_exclusion'?' · Technisch ausgeschlossen':''}</p></div><button class="minimal" data-delete="${i}" title="Aus der Arbeitsliste entfernen">Entfernen</button></div>
 <div class="dategrid">${dateEditor('Ereignisdatum',it.event_date,i,'event_date')}${dateEditor('Meldedatum',it.report_date,i,'report_date')}${dateEditor('Veröffentlichungsdatum',it.publication_date,i,'publication_date')}</div>
 <div class="metagrid"><label>Quelle / Urheber<input type="text" data-i="${i}" data-field="source_name" value="${escape(it.source_name||'')}" placeholder="Nicht ermittelt" /></label><label>Überschrift<input type="text" data-i="${i}" data-field="title" value="${escape(it.title)}" /></label></div>
 <div class="languagebar">${languageSelect(it,i)}${it.original_language==='en'?`<button class="minimal" data-copy-original="${i}" title="Englischen Originaltext für externes Übersetzungsprogramm kopieren">Englischen Originaltext kopieren</button>`:''}</div>
 ${it.original_language==='en'?`<details class="translation" ${translation.text||translation.title?'open':''}><summary>Deutsche Übersetzung aus dienstlichem Programm einfügen ${translation.text||translation.title?'· vorhanden':'· optional'}</summary><p class="smallnote">Nur falls die Weitergabe an das dienstliche Übersetzungsprogramm zulässig ist. Kein automatischer Upload, keine Übersetzungs-API. Original bleibt erhalten.</p><label>Übersetzte Überschrift<input type="text" data-i="${i}" data-tr="title" value="${escape(translation.title||'')}" placeholder="Deutsche Überschrift einfügen" /></label><label class="full">Übersetzter Text<textarea rows="5" data-i="${i}" data-tr="text" placeholder="Deutschen Text aus dem dienstlichen Übersetzungsprogramm einfügen">${escape(translation.text||'')}</textarea></label><label class="check"><input type="checkbox" data-i="${i}" data-tr-reviewed="1" ${translation.reviewed?'checked':''} ${!(translation.title||translation.text)?'disabled':''}/> Übersetzung manuell geprüft</label><p class="source">Status: ${translation.title||translation.text?(translation.reviewed?'manuell geprüft':'extern eingefügt · ungeprüft'):'keine Übersetzung vorhanden'} · dieselbe Ereigniskennung ${escape(it.id)}</p></details>`:''}
 <details><summary>Rohtext und Prüfbefund anzeigen / bearbeiten</summary><p class="smallnote">Falsche Artikelgrenze? Im Rohtext <code>[[WL-TRENNEN]]</code> auf eine eigene Zeile zwischen die Abschnitte setzen, Textfeld verlassen und dann „Am Marker aufteilen“ wählen. Bei neuen Teilmeldungen wird das Ereignisdatum wieder prüfpflichtig.</p><label class="full">Bereinigter Originalinhalt<textarea rows="8" data-i="${i}" data-field="text">${escape(it.text)}</textarea></label><div class="buttons"><button type="button" class="minimal" data-split="${i}">Am Marker aufteilen</button></div><label class="full">Mit einem anderen Abschnitt derselben Quelldatei zusammenführen<select data-merge-target="${i}"><option value="">Zielabschnitt auswählen …</option>${mergeTargets}</select></label><div class="buttons"><button type="button" class="minimal" data-merge="${i}" ${mergeTargets?'':'disabled'}>Ausgewählte Abschnitte zusammenführen</button></div><label class="full">URLs (eine pro Zeile)<textarea rows="2" data-i="${i}" data-field="urls">${escape((it.urls||[]).join('\n'))}</textarea></label><p class="source">Outlook gesendet UTC: ${escape(it.reported_at||'nicht ermittelt')} · empfangen UTC: ${escape(it.received_at||'nicht ermittelt')}</p>${it.event_date?.candidates?.length?`<p class="warn">Datumskandidaten: ${escape(it.event_date.candidates.slice(0,8).map(x=>x.raw).join(' / '))}</p>`:''}${it.review?.length?`<p class="warn">Prüfen: ${escape(it.review.join(' · '))}</p>`:''}</details></article>`;}
function render(){const n=state.items.length;$('count').textContent=n+' Meldungen';$('dupe').textContent=state.duplicates+' Dubletten';$('errors').textContent=state.errors.length+' Importhinweise';const groups={de:[],en:[],other:[]};state.items.forEach((it,i)=>groups[C.languageGroup(it)].push(card(it,i)));
 $('list').innerHTML=n?`<h3 class="group-title">A · Deutsche Originalmeldungen</h3>${groups.de.join('')||'<p class="smallnote">Keine deutschen Originalmeldungen.</p>'}<h3 class="group-title">B · Englische Originalmeldungen</h3>${groups.en.join('')||'<p class="smallnote">Keine englischen Originalmeldungen.</p>'}${groups.other.length?'<h3 class="group-title">C · Sprache ungeklärt</h3>'+groups.other.join(''):''}`:'<div class="empty">Noch keine Eingaben. Ziehe MSG-, EML- oder PDF-Dateien hierher oder füge Text ein.</div>';
 $('errorDetails').textContent=state.errors.join('\n');$('errorBox').hidden=!state.errors.length;$('undoEdit').disabled=!state.editUndo.length;$('exportText').disabled=!n;$('exportMD').disabled=!n;$('exportJSON').disabled=!n;$('copyText').disabled=!n;
 $('textPreview').value=C.asText(state.items,{includeContent:$('fulltext').checked});
}
function exportAs(name,content,mime){const blob=new Blob([content],{type:mime});const a=document.createElement('a');const url=URL.createObjectURL(blob);a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),8000);}
function markEdit(record,field){
 record.edit_history=[...(record.edit_history||[]),{action:'edit',field,at:new Date().toISOString()}];
}
function handleChange(e){const t=e.target;const i=Number(t.dataset.i);if(!Number.isInteger(i)||!state.items[i])return;const r=state.items[i];
 if(t.dataset.key){const key=t.dataset.key,d=r[key],v=t.value;const checked=C.parseDate(v,{basis:'Manuelle Datumskorrektur'});
  if(v&&!checked.value){note('Ungültiges Kalenderdatum.',true);render();return;}
  r[key]={...checked,candidates:d?.candidates||[]};markEdit(r,key);render();return;}
 if(t.dataset.tr||t.dataset.trReviewed){markEdit(r,'translation_de');const tr=r.translation_de||(r.translation_de={title:null,text:null,status:'pending',method:null,reviewed:false});if(t.dataset.tr){tr[t.dataset.tr]=t.value.trim()||null;tr.reviewed=false;tr.method=(tr.title||tr.text)?'external_manual_paste':null;tr.status=(tr.title||tr.text)?'external_unreviewed':'pending';}else{tr.reviewed=!!t.checked&&!!(tr.title||tr.text);tr.status=tr.reviewed?'reviewed':(tr.title||tr.text)?'external_unreviewed':'pending';}render();return;}
 if(t.dataset.field){markEdit(r,t.dataset.field);if(t.dataset.field==='urls')r.urls=t.value.split('\n').map(C.validUrl).filter(Boolean);else {r[t.dataset.field]=t.value;if(t.dataset.field==='text'){if(!(r.review||[]).includes('Originaltext wurde manuell korrigiert; Datums- und Quellenzuordnung prüfen.'))r.review=[...(r.review||[]),'Originaltext wurde manuell korrigiert; Datums- und Quellenzuordnung prüfen.'];r.event_date={...r.event_date,review_required:true};$('textPreview').value=C.asText(state.items,{includeContent:$('fulltext').checked});return;}}render();}
}
$('fileInput').addEventListener('change',e=>{importFiles([...e.target.files]);e.target.value='';});
const drop=$('drop'),dropStatus=$('dropStatus');
function dropMessage(message,isError=false){
 dropStatus.textContent=message;
 dropStatus.classList.toggle('error',isError);
}
document.addEventListener('dragover',event=>{
 if(!drop.contains(event.target))return;
 event.preventDefault();
 if(event.dataTransfer)event.dataTransfer.dropEffect='copy'; // Outlook-Mails nie per Verschieben entfernen.
 drop.classList.add('drag');
},true);
document.addEventListener('dragenter',event=>{if(drop.contains(event.target))drop.classList.add('drag');},true);
document.addEventListener('dragleave',event=>{if(!event.relatedTarget||!drop.contains(event.relatedTarget))drop.classList.remove('drag');},true);
document.addEventListener('drop',event=>{
 if(!drop.contains(event.target))return;
 event.preventDefault();
 event.stopPropagation();
 drop.classList.remove('drag');
 const result=WD.assessDrop(event.dataTransfer); // Synchron lesen: Transferdaten sind nur während drop zugänglich.
 if(result.kind==='files'){
  dropMessage(result.files.length+' Datei(en) erkannt. Importiere lokal …');
  importFiles(result.files).then(()=>{
    dropMessage(result.files.length+' Datei(en) verarbeitet. '+state.items.length+' Meldungsblöcke in der Arbeitsliste; Importhinweise unten prüfen.');
  }).catch(err=>{
    dropMessage('Dateiimport fehlgeschlagen: '+err.message,true);
    note('Dateiimport fehlgeschlagen: '+err.message,true);
  });
  return;
 }
 if(result.kind==='text'){
  const count=importText(result.text,'Outlook-Drop.txt',{
   type:'outlook_drop_text',source_name:'Text aus E-Mail-Drag-and-drop (Metadaten nicht verifiziert)',
   warnings:['Outlook hat nur kopierten Nachrichtentext übergeben, keine MSG/EML-Datei. Versand-/Eingangszeit und Anhänge fehlen; Quelle und Ereignisdatum manuell prüfen.']
  });
  state.editUndo=[];dedupe();render();
  dropMessage(count+' Textmeldung(en) übernommen. Achtung: Mailmetadaten und Anhänge wurden nicht mit übertragen.');
  note('Outlook-Text übernommen, Quelle/Datum/Anhänge bitte prüfen.');
  return;
 }
 const extra=result.hasLink?' Outlook hat lediglich einen Link statt des Mailinhalts übergeben.':'';
 const tip='Outlook übergibt hier keine auslesbare Datei.'+extra+' Speichere die E-Mail zuerst als .msg oder .eml in einem dienstlich zulässigen Ordner und ziehe diese Datei hierher. Alternativ E-Mail-Text öffnen, kopieren und in „Text manuell eingeben“ übernehmen.';
 dropMessage(tip,true);
 note(tip,true);
},true);
$('addText').addEventListener('click',()=>{const s=$('manual').value;if(!s.trim()){note('Bitte Text eingeben.',true);return;}const n=importText(s,'Manueller Import',{source_name:$('manualSource').value.trim()||'Manuell'});$('manual').value='';state.editUndo=[];dedupe();render();note(`${n} Textabschnitte übernommen.`);});
$('list').addEventListener('change',handleChange);
$('list').addEventListener('click',e=>{
 const splitting=e.target.closest('[data-split]');
 if(splitting){const i=Number(splitting.dataset.split);try{const next=E.splitRecord(state.items[i]);rememberEdit();state.items.splice(i,1,...next);render();note('Meldung in zwei prüfpflichtige Abschnitte geteilt. Bitte Überschriften und Ereignisdaten kontrollieren.');}catch(err){note(err.message,true);}return;}
 const merging=e.target.closest('[data-merge]');
 if(merging){const i=Number(merging.dataset.merge),sel=$('list').querySelector('select[data-merge-target="'+i+'"]'),j=Number(sel?.value);
  if(!sel?.value||!Number.isInteger(j)||i===j){note('Bitte zuerst einen Zielabschnitt aus derselben Quelldatei wählen.',true);return;}
  const first=Math.min(i,j),second=Math.max(i,j);
  if(!confirm('Die ausgewählten Rohdatenblöcke in ihrer ursprünglichen Importreihenfolge zusammenführen? Beide Ausgangskennungen bleiben im JSON erhalten. Datumsunterschiede werden zur Prüfung markiert.'))return;
  try{const merged=E.mergeRecords(state.items[first],state.items[second]);rememberEdit();state.items.splice(second,1);state.items.splice(first,1,merged);render();note('Abschnitte zusammengeführt. Neue Meldungs-ID; Herkunft und Datumsprüfungen erhalten.');}catch(err){note(err.message,true);}return;
 }
 const copy=e.target.closest('[data-copy-original]');if(copy){const x=state.items[Number(copy.dataset.copyOriginal)];const txt=[x.title,x.text].filter(Boolean).join('\n\n');if(!navigator.clipboard?.writeText){note('Automatisches Kopieren blockiert. Originaltext unter Rohtext anzeigen und manuell markieren.',true);return;}navigator.clipboard.writeText(txt).then(()=>note('Englischen Originaltext für dienstliche Übersetzung kopiert.')).catch(()=>note('Zwischenablage blockiert. Originaltext unter Rohtext anzeigen und manuell markieren.',true));return;}const b=e.target.closest('[data-delete]');if(!b)return;rememberEdit();state.items.splice(Number(b.dataset.delete),1);render();note('Meldung aus der Arbeitsliste entfernt (nur lokal).');});
$('undoEdit').addEventListener('click',()=>{const last=state.editUndo.pop();if(!last)return;state.items=JSON.parse(last);render();note('Letzte Teilung, Zusammenführung oder Löschung rückgängig gemacht.');});
$('fulltext').addEventListener('change',render);$('exportText').addEventListener('click',()=>exportAs('white-lightning-destillat.txt',C.asText(state.items,{includeContent:$('fulltext').checked}),'text/plain;charset=utf-8'));
$('exportMD').addEventListener('click',()=>exportAs('white-lightning-destillat.md',C.asMarkdown(state.items,{includeContent:$('fulltext').checked}),'text/markdown;charset=utf-8'));
$('exportJSON').addEventListener('click',()=>exportAs('white-lightning-events.json',JSON.stringify(C.makeBundle(state.items,new Date().toISOString()),null,2),'application/json;charset=utf-8'));
$('copyText').addEventListener('click',()=>{navigator.clipboard.writeText(C.asText(state.items,{includeContent:$('fulltext').checked})).then(()=>note('Textdestillat in die Zwischenablage kopiert.')).catch(()=>note('Zwischenablage blockiert; Text unten markieren.',true));});
$('clear').addEventListener('click',()=>{if(!confirm('Alle importierten Daten im aktuellen Browserfenster entfernen?'))return;state.items=[];state.errors=[];state.files=0;state.duplicates=0;state.editUndo=[];render();note('Lokale Arbeitsliste geleert.');});
render();
})();