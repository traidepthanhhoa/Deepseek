<!-- ===== Duckie UI patch: hộp thoại và danh sách chat đẹp (dán trước </body>) ===== -->
<style>
dialog.dk{border:0;border-radius:26px;padding:24px;width:min(440px,calc(100% - 32px));background:var(--card);color:var(--ink);font:inherit;box-shadow:0 24px 60px rgb(60 40 0/.28);animation:pop .25s ease-out}
dialog.dk::backdrop{background:rgb(40 30 10/.38);backdrop-filter:blur(6px)}
.dk h3{margin:0 0 6px;font-size:19px;font-weight:800;display:flex;align-items:center;gap:10px}
.dk h3::before{content:"";width:12px;height:12px;border-radius:50%;background:var(--sun)}
.dk p{margin:0 0 18px;color:var(--soft);white-space:pre-wrap;overflow-wrap:anywhere}
.dk input{width:100%;margin-bottom:18px}
.dk .acts{display:flex;justify-content:flex-end;gap:8px}
.dk .acts button{padding:10px 22px}
.dk .ok{background:var(--me);color:var(--meink);border:0;font-weight:800}
#chats{display:none}
#clist{display:flex;flex-direction:column;gap:4px;flex:1 1 0;min-height:110px;overflow-y:auto;padding:2px}
.ci{width:100%;text-align:left;border:0;background:transparent;border-radius:14px;padding:9px 14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;transition:background .2s,transform .15s}
.ci:hover{background:color-mix(in srgb,var(--me) 14%,transparent)}
.ci[aria-current=true]{background:color-mix(in srgb,var(--me) 30%,var(--card));font-weight:800}
@media(max-width:799px){
#clist{flex:none;flex-basis:100%;flex-direction:row;min-height:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none}
.ci{width:auto;flex:none;max-width:70vw;border:1px solid var(--line)}
}
</style>
<script>
// Hộp thoại riêng thay cho alert / confirm / prompt của trình duyệt
function ask({ text, input, ok = 'OK', cancel }) {
  return new Promise(done => {
    const d = document.createElement('dialog'), f = document.createElement('form');
    d.className = 'dk'; f.method = 'dialog';
    const h = document.createElement('h3'), p = document.createElement('p'), acts = document.createElement('div');
    h.textContent = 'Duckie A.I'; p.textContent = text; acts.className = 'acts';
    f.append(h, p);
    let box;
    if (input !== undefined) { box = document.createElement('input'); box.value = input; f.append(box); }
    if (cancel) {
      const c = document.createElement('button');
      c.value = 'cancel'; c.textContent = 'Hủy'; c.formNoValidate = true; acts.append(c);
    }
    const b = document.createElement('button');
    b.className = 'ok'; b.value = 'ok'; b.textContent = ok; acts.append(b);
    f.append(acts); d.append(f); document.body.append(d);
    d.addEventListener('close', () => { const r = { ok: d.returnValue === 'ok', value: box ? box.value.trim() : '' }; d.remove(); done(r); });
    d.showModal ? d.showModal() : d.setAttribute('open', '');
    (box || b).focus();
  });
}
window.alert = m => { ask({ text: String(m) }); };

// Danh sách cuộc trò chuyện dạng nút, tên dài tự cắt bằng "…"
const clist = document.createElement('div');
clist.id = 'clist'; clist.setAttribute('role', 'list');
$('new').after(clist);
function drawList() {
  clist.replaceChildren(...chats.map(c => {
    const b = document.createElement('button');
    b.className = 'ci'; b.textContent = c.title; b.title = c.title;
    b.setAttribute('role', 'listitem');
    b.setAttribute('aria-current', c === current);
    b.disabled = busy;
    b.onclick = () => { if (!busy && c !== current) open_(c); };
    return b;
  }));
  clist.querySelector('[aria-current=true]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}
window.refreshList = function () {
  $('chats').replaceChildren(...chats.map((c, i) => new Option(c.title, i)));
  $('chats').value = chats.indexOf(current);
  drawList();
};
window.lock = function (on) {
  for (const id of ['new', 'del', 'ren', 'chats']) $(id).disabled = on;
  clist.querySelectorAll('button').forEach(b => b.disabled = on);
};
refreshList();

// Xóa / đổi tên / thêm model bằng hộp thoại riêng
$('del').onclick = async () => {
  if (busy) return;
  if (current.msgs.length && !(await ask({ text: 'Xóa cuộc trò chuyện này? Việc này không hoàn tác được.', ok: 'Xóa', cancel: true })).ok) return;
  chats.splice(chats.indexOf(current), 1);
  save(); startNew();
};
$('ren').onclick = async () => {
  if (busy) return;
  const r = await ask({ text: 'Tên mới cho cuộc trò chuyện:', input: current.title, ok: 'Lưu', cancel: true });
  if (r.ok && r.value) { current.title = r.value.slice(0, 40); save(); refreshList(); }
};
// Chạy trước trình xử lý cũ (dùng prompt) và chặn nó lại
$('model').addEventListener('change', async e => {
  if ($('model').value !== '__add') return;
  e.stopImmediatePropagation();
  const r = await ask({ text: 'Nhập tên model (ví dụ gemini-2.5-pro):', input: '', ok: 'Thêm', cancel: true });
  if (!r.ok || !r.value) return pickModel(lastModel);
  addModel(r.value);
  try { const l = JSON.parse(store.get('models') || '[]'); if (!l.includes(r.value)) store.set('models', JSON.stringify([...l, r.value])); } catch {}
  pickModel(r.value);
}, true);
</script>
