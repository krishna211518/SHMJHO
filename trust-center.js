(() => {
  const $ = (s) => document.querySelector(s);
  const safe = (s) => String(s).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
  function inspect(text) {
    const checks = [
      [/\b(urgent|immediately|act now|last chance|account suspended|final warning)\b/i, "Pressure or urgency", "The wording pushes the reader to act quickly. Pause and verify independently."],
      [/\b(otp|one.?time password|password|pin|cvv|upi pin)\b/i, "Credential or code request", "Never share an OTP, password, PIN or CVV with someone who contacts you."],
      [/\b(send money|pay now|processing fee|transfer|deposit|upi|bank account)\b/i, "Payment language", "Check payment requests through the organisation's official app or contact details."],
      [/\b(won|winner|prize|lottery|free gift|guaranteed reward)\b/i, "Prize or reward claim", "Unexpected prizes and guaranteed rewards deserve extra scrutiny."],
      [/\b(government|police|court|bank|tax department|official|customer support)\b/i, "Authority or organisation named", "A name or logo does not prove the sender is genuine."],
      [/https?:\/\/|www\.|bit\.ly|tinyurl|t\.co/i, "Link included", "This local tool does not open or inspect links. Visit the official website yourself."]
    ];
    const signals = checks.filter(x => x[0].test(text)).map(x => ({title:x[1], detail:x[2]}));
    return {signals, level: signals.length >= 3 ? "Several warning patterns" : signals.length ? "Some warning patterns" : "No common warning pattern detected"};
  }
  function render(text, target) {
    const result = inspect(text);
    const cards = result.signals.length
      ? result.signals.map(s => '<div class="signal-item"><strong>'+safe(s.title)+'</strong>'+safe(s.detail)+'</div>').join("")
      : '<div class="signal-item good"><strong>No common wording flags found</strong>This does not mean the message is safe or true. Verify independently.</div>';
    target.innerHTML = '<div class="audit-summary"><b>'+safe(result.level)+'</b><small>'+result.signals.length+' pattern(s) flagged. This is not a truth score or proof of fraud.</small></div><div class="signal-list">'+cards+'</div>';
  }
  $("#trustAnalyze")?.addEventListener("click", () => {
    const value = $("#trustMessage").value.trim();
    if (!value) { $("#trustResult").textContent = "Paste a message or claim first."; return; }
    render(value, $("#trustResult"));
  });
  $("#trustClear")?.addEventListener("click", () => {
    $("#trustMessage").value = "";
    $("#trustResult").textContent = "Your review will appear here.";
  });
  const KEY = "samjho-evidence-notes-v1";
  const getNotes = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
  function drawNotes() {
    const box = $("#evidenceList");
    if (!box) return;
    const notes = getNotes();
    box.innerHTML = notes.length ? notes.map((n,i) =>
      '<div class="evidence-item"><button class="evidence-delete" data-delete-note="'+i+'">Delete ×</button><b>'+safe(n.title)+'</b><p>'+safe(n.note)+'</p><small>'+safe(n.date)+'</small></div>'
    ).join("") : '<div class="empty-state">No evidence notes saved yet.</div>';
    box.querySelectorAll("[data-delete-note]").forEach(button => button.addEventListener("click", () => {
      const list = getNotes(); list.splice(Number(button.dataset.deleteNote), 1);
      localStorage.setItem(KEY, JSON.stringify(list)); drawNotes();
    }));
  }
  $("#saveEvidence")?.addEventListener("click", () => {
    const title = $("#evidenceTitle").value.trim();
    const note = $("#evidenceNote").value.trim();
    if (!title || !note) { alert("Add a title and a note first."); return; }
    const notes = getNotes();
    notes.unshift({title, note, date:new Date().toLocaleString()});
    localStorage.setItem(KEY, JSON.stringify(notes.slice(0,40)));
    $("#evidenceTitle").value = ""; $("#evidenceNote").value = ""; drawNotes();
  });
  $("#batchAnalyze")?.addEventListener("click", () => {
    const items = $("#batchMessages").value.split(/\n+/).map(x => x.trim()).filter(Boolean);
    const box = $("#batchResults");
    if (!items.length) { box.textContent = "Add at least one message, each on a new line."; return; }
    box.innerHTML = items.slice(0,20).map((item,i) => {
      const r = inspect(item);
      return '<div class="batch-item"><b>Item '+(i+1)+' · '+r.signals.length+' flag(s)</b><small>'+safe(r.level)+'. '+safe(r.signals.map(s=>s.title).join(", ") || "No common patterns detected")+'</small></div>';
    }).join("");
    if (items.length > 20) box.innerHTML += '<div class="empty-state">Only the first 20 entries were reviewed.</div>';
  });
  drawNotes();
})();