// Fluentigo v2 (no backend) — change contacts here:
const CONTACTS = {
  telegramUsername: "your_telegram", // без @
  email: "your@email.com"
};

// Mobile menu
const toggle = document.querySelector(".nav-toggle");
const menu = document.querySelector("#menu");
if (toggle && menu) {
  toggle.addEventListener("click", () => {
    const open = menu.classList.toggle("open");
    toggle.setAttribute("aria-expanded", String(open));
  });
  menu.addEventListener("click", (e) => {
    if (e.target.closest("a")) {
      menu.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    }
  });
}

// Year
const year = document.querySelector("#year");
if (year) year.textContent = String(new Date().getFullYear());

// Quick links
const tgLink = document.querySelector("#tgLink");
const mailLink = document.querySelector("#mailLink");

function setQuickLinks(message) {
  const tg = `https://t.me/${CONTACTS.telegramUsername}?text=${encodeURIComponent(message)}`;
  const mail = `mailto:${CONTACTS.email}?subject=${encodeURIComponent("Заявка — Fluentigo")}&body=${encodeURIComponent(message)}`;
  if (tgLink) tgLink.href = tg;
  if (mailLink) mailLink.href = mail;
}
setQuickLinks("Привіт! Хочу записатися на пробний урок (Fluentigo).");

// Builder recommendation
const builderForm = document.querySelector("#builderForm");
const builderResult = document.querySelector("#builderResult");

function recommend({format, pace, goal}) {
  if (format === "club") return {name:"Клуб (абонемент)", why:"Фокус на speaking — піднімає розмову без стресу.", next:"#club"};
  if (goal === "exam" || pace === "int") return {name:"Intensive (12 уроків)", why:"Є дедлайн або потрібен швидкий ріст.", next:"#packages"};
  if (format === "group") return {name:"Standard (група)", why:"Стабільний темп + програма рівня.", next:"#groups"};
  return {name:"Standard (8 уроків)", why:"Найкращий баланс для більшості.", next:"#packages"};
}

if (builderForm && builderResult) {
  builderForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(builderForm).entries());
    const r = recommend(data);

    const msg = [
      "Рекомендація (Fluentigo):",
      `Мова: ${data.language || "-"}`,
      `Ціль: ${data.goal || "-"}`,
      `Формат: ${data.format || "-"}`,
      `Темп: ${data.pace || "-"}`,
      `Рекомендовано: ${r.name}`,
      data.note ? `Коментар: ${data.note}` : ""
    ].filter(Boolean).join("\n");

    builderResult.innerHTML = `
      <h3>Рекомендація: <span style="font-weight:900">${r.name}</span></h3>
      <p class="muted">${r.why}</p>
      <a class="btn btn-primary btn-full" href="#trial">Записатися на пробний</a>
      <a class="btn btn-ghost btn-full" href="${r.next}">Подивитись деталі</a>
    `;

    setQuickLinks(msg);
  });
}

// Teacher pick -> prefill trial form
const teacherInput = document.querySelector("#teacherInput");
document.querySelectorAll(".pick").forEach((btn) => {
  btn.addEventListener("click", () => {
    const name = btn.getAttribute("data-teacher") || "";
    if (teacherInput) teacherInput.value = name;
    location.hash = "#trial";
  });
});

// Trial form: open Telegram or Email
const trialForm = document.querySelector("#trialForm");
if (trialForm) {
  trialForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(trialForm).entries());
    const msg = [
      "Заявка на пробний урок (Fluentigo):",
      `Ім’я: ${data.name || "-"}`,
      `Месенджер: ${data.messenger || "-"}`,
      `Контакт: ${data.contact || "-"}`,
      `Інтерес: ${data.interest || "-"}`,
      data.teacher ? `Викладач: ${data.teacher}` : "",
      data.comment ? `Коментар: ${data.comment}` : ""
    ].filter(Boolean).join("\n");

    setQuickLinks(msg);

    const messenger = String(data.messenger || "").toLowerCase();
    const url = messenger.includes("email") ? mailLink?.href : tgLink?.href;
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  });
}



// ===== v6: Choice modal + Wizard =====
function openDialog(id){
  const d = document.getElementById(id);
  if (d && d.showModal) d.showModal();
}
function closeDialog(id){
  const d = document.getElementById(id);
  if (d && d.open) d.close();
}

const managerLink = document.getElementById("managerLink");
if (managerLink){
  managerLink.href = `https://t.me/${CONTACTS.telegramUsername}?text=${encodeURIComponent("Привіт! Хочу підібрати формат/пакет (Fluentigo). Підкажіть, будь ласка.")}`;
}

function hookOpen(el){
  if (!el) return;
  el.addEventListener("click",(e)=>{
    e.preventDefault();
    openDialog("choiceModal");
  });
}
hookOpen(document.getElementById("openChoiceCta"));
hookOpen(document.getElementById("openChoiceSticky"));

document.querySelectorAll("[data-close]").forEach(btn=>{
  btn.addEventListener("click", ()=>{
    closeDialog(btn.getAttribute("data-close"));
  });
});

const startWizardBtn = document.getElementById("startWizardBtn");
if (startWizardBtn){
  startWizardBtn.addEventListener("click", ()=>{
    closeDialog("choiceModal");
    openDialog("wizardModal");
    wizardReset();
    renderStep();
  });
}

const WIZ_STEPS = [
  { key:"language", title:"Мова", hint:"Обери мову", options:[
    {v:"de", t:"Німецька", d:"Для роботи, навчання, інтеграції"},
    {v:"en", t:"Англійська", d:"Speaking, робота, міжнародне середовище"},
    {v:"fr", t:"Французька", d:"З нуля або для життя/подорожей"},
  ]},
  { key:"goal", title:"Ціль", hint:"Для чого ти вивчаєш мову?", options:[
    {v:"job", t:"Робота", d:"співбесіди, дзвінки, листування"},
    {v:"move", t:"Переїзд", d:"інтеграція, побут, документи"},
    {v:"exam", t:"Екзамен", d:"структура + тренування форматів"},
    {v:"life", t:"Для життя", d:"подорожі, хобі, комфорт"},
  ]},
  { key:"format", title:"Формат", hint:"Як хочеш займатися?", options:[
    {v:"ind", t:"Індивідуально", d:"обери викладача під себе"},
    {v:"group", t:"Група", d:"A1–B2 • Standard/Intensive"},
    {v:"club", t:"Розмовний клуб", d:"speaking-практика"},
  ]},
  { key:"pace", title:"Темп", hint:"Який темп комфортний?", options:[
    {v:"std", t:"Standard", d:"стабільно без перегрузу"},
    {v:"int", t:"Intensive", d:"швидко під дедлайн"},
  ]},
  { key:"confirm", title:"Результат", hint:"Рекомендація пакету", options:[] },
];

let wizIndex = 0;
let wizData = { language:null, goal:null, format:null, pace:null };

const wiz = document.getElementById("wiz");
const stepBar = document.getElementById("stepBar");
const stepLabel = document.getElementById("stepLabel");
const stepHint = document.getElementById("stepHint");
const wizBack = document.getElementById("wizBack");
const wizNext = document.getElementById("wizNext");

function wizardReset(){
  wizIndex = 0;
  wizData = { language:null, goal:null, format:null, pace:null };
  if (wizBack) wizBack.disabled = true;
  if (wizNext) wizNext.textContent = "Далі";
}
function canNext(){
  const key = WIZ_STEPS[wizIndex].key;
  if (key === "confirm") return true;
  return Boolean(wizData[key]);
}
function recommendPackage(){
  const {format, pace, goal} = wizData;
  if (format === "club") return {name:"Клуб (абонемент)", why:"Фокус на speaking без стресу.", next:"#club"};
  if (goal === "exam" || pace === "int") return {name:"Intensive (12 уроків)", why:"Є дедлайн або потрібен швидкий ріст.", next:"#packages"};
  if (format === "group") return {name:"Standard (група)", why:"Стабільний темп + програма рівня.", next:"#groups"};
  return {name:"Standard (8 уроків)", why:"Найкращий баланс для більшості.", next:"#packages"};
}
function renderStep(){
  if (!wiz) return;
  const step = WIZ_STEPS[wizIndex];
  const total = WIZ_STEPS.length;
  const prog = Math.round(((wizIndex+1)/total)*100);

  if (stepBar) stepBar.style.width = prog + "%";
  if (stepLabel) stepLabel.textContent = `Крок ${wizIndex+1}/${total}`;
  if (stepHint) stepHint.textContent = step.hint;

  if (wizBack) wizBack.disabled = wizIndex === 0;
  if (wizNext) wizNext.disabled = !canNext();
  if (wizNext) wizNext.textContent = (step.key === "confirm") ? "Готово" : "Далі";

  if (step.key !== "confirm"){
    const key = step.key;
    const selected = wizData[key];

    wiz.innerHTML = `
      <div class="wiz-card">
        <h3 style="margin:0 0 10px">${step.title}</h3>
        <div class="wiz-grid">
          ${step.options.map(o => `
            <div class="opt ${selected===o.v ? "selected":""}" data-key="${key}" data-val="${o.v}">
              <b>${o.t}</b><span>${o.d}</span>
            </div>
          `).join("")}
        </div>
      </div>
    `;

    wiz.querySelectorAll(".opt").forEach(el=>{
      el.addEventListener("click", ()=>{
        const k = el.getAttribute("data-key");
        const v = el.getAttribute("data-val");
        wizData[k] = v;
        renderStep();
      });
    });
  } else {
    const rec = recommendPackage();
    const msg = [
      "Підбір (Fluentigo):",
      `Мова: ${wizData.language || "-"}`,
      `Ціль: ${wizData.goal || "-"}`,
      `Формат: ${wizData.format || "-"}`,
      `Темп: ${wizData.pace || "-"}`,
      `Рекомендація: ${rec.name}`,
    ].join("\n");

    if (typeof setQuickLinks === "function") setQuickLinks(msg);

    wiz.innerHTML = `
      <div class="wiz-card">
        <h3 style="margin:0 0 6px">Рекомендація: <span style="color:var(--accent);font-weight:800">${rec.name}</span></h3>
        <p class="muted">${rec.why}</p>
        <div style="display:grid;gap:10px;margin-top:12px">
          <a class="btn btn-primary btn-full" href="#trial" id="goTrialFromWizard">Записатися на пробний</a>
          <a class="btn btn-ghost btn-full" href="#" id="writeManagerFromWizard">Написати менеджеру</a>
        </div>
      </div>
    `;
    const wm = document.getElementById("writeManagerFromWizard");
    if (wm) wm.href = `https://t.me/${CONTACTS.telegramUsername}?text=${encodeURIComponent(msg)}`;

    const gt = document.getElementById("goTrialFromWizard");
    if (gt) gt.addEventListener("click", ()=> closeDialog("wizardModal"));
  }
}

if (wizBack){
  wizBack.addEventListener("click", ()=>{
    if (wizIndex > 0){ wizIndex--; renderStep(); }
  });
}
if (wizNext){
  wizNext.addEventListener("click", ()=>{
    const key = WIZ_STEPS[wizIndex].key;
    if (key === "confirm"){
      closeDialog("wizardModal");
      openDialog("choiceModal");
      return;
    }
    if (!canNext()) return;
    wizIndex = Math.min(wizIndex + 1, WIZ_STEPS.length - 1);
    renderStep();
  });
}


// ===== v7: open choice from any element + carry teacher name =====
function openChoice(){
  const d = document.getElementById("choiceModal");
  if (d && d.showModal) d.showModal();
}

const openChoiceHero = document.getElementById("openChoiceHero");
if (openChoiceHero){
  openChoiceHero.addEventListener("click",(e)=>{ e.preventDefault(); openChoice(); });
}

document.querySelectorAll("[data-open-choice]").forEach((el)=>{
  el.addEventListener("click",(e)=>{
    e.preventDefault();
    const t = el.getAttribute("data-teacher");
    if (t) localStorage.setItem("fluentigo_teacher", t);
    openChoice();
  });
});
