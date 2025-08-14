
async function loadJSON(path){ const r=await fetch(path); if(!r.ok) throw new Error('fail '+path); return r.json(); }
async function initToday(){
  const el = document.getElementById('today-list'); if(!el) return;
  const d = new Date(); const key = (d.getMonth()+1).toString().padStart(2,'0')+'-'+d.getDate().toString().padStart(2,'0');
  try{
    const data = await loadJSON('data/today.json'); const items = data[key]||[];
    el.innerHTML = items.length? items.map(x=>`<div class="card"><h3>${x.year}: ${x.title}</h3><p>${x.text||''}</p>${x.link?`<p class="small"><a href="${x.link}" target="_blank">Подробнее</a></p>`:''}</div>`).join('') : '<p class="small">Нет записей на эту дату.</p>';
  }catch(e){ el.innerHTML = '<p class="small">Ошибка загрузки data/today.json</p>'; }
}
async function initQuiz(){
  const root = document.getElementById('quiz-root'); if(!root) return;
  const url = new URL(window.location.href); const qfile = url.searchParams.get('q')||'sample_quiz.json';
  const quiz = await loadJSON('data/'+qfile);
  const area = document.getElementById('quiz-area'); const resultBox = document.getElementById('quiz-result');
  const nameInput = document.getElementById('student-name');
  document.getElementById('start-quiz').addEventListener('click', ()=>{
    area.innerHTML=''; resultBox.innerHTML=''; renderQuiz(quiz, area, nameInput.value.trim());
  });
}
function renderQuiz(quiz, container, studentName){
  const form = document.createElement('form'); form.innerHTML = `<h2>${quiz.title}</h2><p class="small">${quiz.description||''}</p>`;
  (quiz.questions||[]).forEach((q,idx)=>{
    const block = document.createElement('div'); block.className='card'; block.innerHTML = `<h3>${idx+1}. ${q.text}</h3>`;
    const list = document.createElement('div');
    (q.options||[]).forEach((opt,i)=>{
      const id=`q${idx}_o${i}`; const row=document.createElement('div'); row.style.margin='6px 0';
      row.innerHTML = `<label for="${id}"><input type="radio" name="q${idx}" id="${id}" value="${i}"> ${opt}</label>`; list.appendChild(row);
    });
    block.appendChild(list); form.appendChild(block);
  });
  const submit=document.createElement('button'); submit.type='submit'; submit.className='btn'; submit.textContent='Завершить тест'; form.appendChild(submit);
  form.addEventListener('submit', (e)=>{
    e.preventDefault(); let score=0; const answers=[];
    quiz.questions.forEach((q,idx)=>{ const c=form.querySelector(`input[name="q${idx}"]:checked`); const v=c?parseInt(c.value,10):-1; answers.push(v); if(v===q.answer) score++; });
    const percent=Math.round((score/quiz.questions.length)*100); const res=document.getElementById('quiz-result');
    res.innerHTML = `<div class="alert ${percent>=70?'success':(percent>=50?'warn':'error')}"><strong>Результат: ${score}/${quiz.questions.length} (${percent}%).</strong><div class="small">Порог 70% — зачёт.</div></div>
      <h3>Разбор</h3>` +
      quiz.questions.map((q,idx)=>{
        const ok=answers[idx]===q.answer; const your=answers[idx]>=0?q.options[answers[idx]]:'—';
        return `<div class="card"><div><strong>${idx+1}. ${q.text}</strong></div><div class="small">Ваш ответ: ${your}</div><div class="small">Верный ответ: ${q.options[q.answer]}</div>${q.explain?`<div class="small">${q.explain}</div>`:''}<div class="small" style="color:${ok?'var(--success)':'var(--danger)'}">${ok?'Верно':'Неверно'}</div></div>`;
      }).join('');
    const attempt={student: studentName||'без имени', quiz: quiz.title, score, total: quiz.questions.length, percent, at: new Date().toISOString()};
    const key='history_quiz_attempts'; const prev=JSON.parse(localStorage.getItem(key)||'[]'); prev.push(attempt); localStorage.setItem(key, JSON.stringify(prev));
  });
  container.appendChild(form);
}
function loadAttempts(){
  const box=document.getElementById('attempts-box'); if(!box) return;
  const key='history_quiz_attempts'; const data=JSON.parse(localStorage.getItem(key)||'[]').reverse();
  if(data.length===0){ box.innerHTML='<p class="small">Попыток пока нет.</p>'; return; }
  box.innerHTML = `<table><thead><tr><th>Студент</th><th>Тест</th><th>Результат</th><th>Дата</th></tr></thead><tbody>${
    data.map(a=>`<tr><td>${a.student}</td><td>${a.quiz}</td><td>${a.score}/${a.total} (${a.percent}%)</td><td>${new Date(a.at).toLocaleString()}</td></tr>`).join('')
  }</tbody></table><p><button class="btn" id="clear-attempts">Очистить</button></p>`;
  document.getElementById('clear-attempts').onclick=()=>{ localStorage.removeItem(key); loadAttempts(); };
}
document.addEventListener('DOMContentLoaded', ()=>{ initToday(); initQuiz(); loadAttempts(); });
