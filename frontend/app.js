// Frontend logic: CodeMirror editor, live preview, and API call to backend
let editor = CodeMirror.fromTextArea(document.getElementById('code'), {
  lineNumbers: true,
  mode: 'javascript',
  theme: 'default',
  indentUnit: 2,
  tabSize: 2
});

const languageEl = document.getElementById('language');
const actionEl = document.getElementById('action');
const previewFrame = document.getElementById('preview');
const sendBtn = document.getElementById('send');
const runBtn = document.getElementById('run-preview');
const responseEl = document.getElementById('response');
const clearBtn = document.getElementById('clear');

function setEditorMode(lang){
  if(lang === 'html'){ editor.setOption('mode','htmlmixed'); }
  else if(lang === 'css'){ editor.setOption('mode','css'); }
  else if(lang === 'javascript'){ editor.setOption('mode','javascript'); }
  else { editor.setOption('mode','javascript'); }
}

languageEl.addEventListener('change', ()=> setEditorMode(languageEl.value));

runBtn.addEventListener('click', ()=>{
  const lang = languageEl.value;
  const code = editor.getValue();
  if(lang === 'html' || lang === 'css' || lang === 'javascript'){
    const html = lang === 'html' ? code : '';
    const css = lang === 'css' ? code : '';
    const js = lang === 'javascript' ? code : '';
    const src = `
<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${html}<script>${js}<\/script></body></html>`;
    previewFrame.srcdoc = src;
  } else {
    responseEl.textContent = 'Live preview only supports HTML/CSS/JS.';
  }
});

clearBtn.addEventListener('click', ()=>{ editor.setValue(''); responseEl.textContent=''; previewFrame.srcdoc=''; });

async function askAI(){
  responseEl.textContent = 'Thinking...';
  const payload = {
    language: languageEl.value,
    action: actionEl.value,
    code: editor.getValue()
  };
  try{
    const res = await fetch('/api/analyze', {
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body: JSON.stringify(payload)
    });
    if(!res.ok){
      const txt = await res.text();
      responseEl.textContent = 'Server error: ' + txt;
      return;
    }
    const data = await res.json();
    responseEl.textContent = data.result || JSON.stringify(data, null, 2);
  }catch(err){
    responseEl.textContent = 'Network or server error. Make sure the backend is running. ' + err.message;
  }
}

sendBtn.addEventListener('click', askAI);
