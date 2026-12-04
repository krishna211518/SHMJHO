(() => {
  const $ = (s) => document.querySelector(s);
  const input = $('#auditInput');
  if (!input) return;
  const state = { style: 'forensic', domain: 'auto', last: null };
  const safeText = (s) => String(s || '').replace(/[<>]/g, '');
  const splitClaims = (raw) => raw.split(/(?<=[.!?])\s+|\n+/).map(s => s.trim()).filter(Boolean).slice(0, 20);
  const classify = (s) => {
    const t = s.toLowerCase();
    if (/\b(₹|rs\.?|rupees?|interest|loan|tax|gst|bank|finance|profit|loss)\b/.test(t)) return 'Finance / numbers';
    if (/\b(force|energy|speed|velocity|mass|gravity|voltage|current|physics)\b/.test(t)) return 'Physics';
    if (/\b(element|atom|molecule|chemical|reaction|acid|base|chemistry)\b/.test(t)) return 'Chemistry';
    if (/(?:->|→|⇌)/.test(s) && /[A-Z][a-z]?\d*/.test(s)) return 'Chemistry';
    if (/\b(cell|gene|dna|protein|species|organism|biology|disease)\b/.test(t)) return 'Biology';
    if (/\b(date|day|month|year|calendar|weekday)\b/.test(t)) return 'Calendar';
    if (/\d/.test(t) && /[=+*/-]/.test(t)) return 'Math / calculation';
    return 'General claim';
  };
  // Safe arithmetic parser: supports only numbers, + - * / and parentheses; never evals input.
  const arithmeticValue = (source) => {
    const tokens = source.match(/\d+(?:\.\d+)?|[()+*/-]/g);
    if (!tokens || tokens.join('') !== source.replace(/\s+/g, '')) return null;
    let pos = 0;
    const expr = () => {
      let value = term();
      while (tokens[pos] === '+' || tokens[pos] === '-') {
        const op = tokens[pos++], rhs = term();
        value = op === '+' ? value + rhs : value - rhs;
      }
      return value;
    };
    const term = () => {
      let value = factor();
      while (tokens[pos] === '*' || tokens[pos] === '/') {
        const op = tokens[pos++], rhs = factor();
        if (op === '/' && rhs === 0) throw new Error('division by zero');
        value = op === '*' ? value * rhs : value / rhs;
      }
      return value;
    };
    const factor = () => {
      if (tokens[pos] === '+') { pos++; return factor(); }
      if (tokens[pos] === '-') { pos++; return -factor(); }
      if (tokens[pos] === '(') {
        pos++; const value = expr();
        if (tokens[pos++] !== ')') throw new Error('unclosed parenthesis');
        return value;
      }
      const token = tokens[pos++];
      if (!token || !/^\d+(?:\.\d+)?$/.test(token)) throw new Error('invalid number');
      return Number(token);
    };
    const value = expr();
    if (pos !== tokens.length || !Number.isFinite(value)) throw new Error('invalid expression');
    return value;
  };
  const checkNumericEquation = (claim) => {
    const match = claim.match(/(?:^|[^\w.])([0-9.()+*/\s-]{1,80})=([0-9.()+*/\s-]{1,80})(?:$|[^\w.])/);
    if (!match) return null;
    try {
      const left = arithmeticValue(match[1].trim().replace(/[.,;:!?]+$/, ''));
      const right = arithmeticValue(match[2].trim().replace(/[.,;:!?]+$/, ''));
      if (left === null || right === null) return null;
      const equal = Math.abs(left - right) <= 1e-9 * Math.max(1, Math.abs(left), Math.abs(right));
      return { equal, left, right, note: equal
        ? 'PASS: both sides evaluate to ' + left + ' within a small rounding tolerance.'
        : 'MISMATCH: left side = ' + left + ', right side = ' + right + '. The numeric equality does not hold.' };
    } catch (_) { return null; }
  };

  // Conservative neutral-formula parser for simple chemical equations.
  // Supports element symbols, integer subscripts and parenthesized groups.
  const parseFormula = (formula) => {
    let i = 0;
    const parseGroup = (nested) => {
      const atoms = {};
      while (i < formula.length && formula[i] !== ')') {
        if (formula[i] === '(') {
          i++;
          const inner = parseGroup(true);
          if (formula[i] !== ')') throw new Error('unclosed group');
          i++;
          let digits = '';
          while (/\d/.test(formula[i] || '')) digits += formula[i++];
          const multiplier = digits ? Number(digits) : 1;
          Object.keys(inner).forEach(k => atoms[k] = (atoms[k] || 0) + inner[k] * multiplier);
        } else {
          const match = formula.slice(i).match(/^([A-Z][a-z]?)(\d*)/);
          if (!match) throw new Error('unsupported formula');
          i += match[0].length;
          const count = match[2] ? Number(match[2]) : 1;
          if (!Number.isSafeInteger(count) || count < 1) throw new Error('invalid subscript');
          atoms[match[1]] = (atoms[match[1]] || 0) + count;
        }
      }
      if (nested && !Object.keys(atoms).length) throw new Error('empty group');
      return atoms;
    };
    const result = parseGroup(false);
    if (i !== formula.length || !Object.keys(result).length) throw new Error('unsupported formula');
    return result;
  };
  const checkChemicalEquation = (claim) => {
    const arrow = claim.match(/(?:->|→|⇌|=)/);
    if (!arrow) return null;
    const sides = claim.split(/(?:->|→|⇌|=)/);
    if (sides.length !== 2) return null;
    const parseSide = (side) => {
      const parts = side.trim().split(/\s*\+\s*/);
      if (!parts.length || parts.length > 8) throw new Error('unsupported side');
      const total = {};
      parts.forEach(part => {
        const m = part.trim().match(/^(\d+)?([A-Z][A-Za-z0-9()]*)$/);
        if (!m) throw new Error('unsupported species');
        const coefficient = m[1] ? Number(m[1]) : 1;
        if (!Number.isSafeInteger(coefficient) || coefficient < 1 || coefficient > 1000) throw new Error('invalid coefficient');
        const atoms = parseFormula(m[2]);
        Object.keys(atoms).forEach(k => total[k] = (total[k] || 0) + atoms[k] * coefficient);
      });
      return total;
    };
    try {
      const left = parseSide(sides[0]), right = parseSide(sides[1]);
      const elements = [...new Set([...Object.keys(left), ...Object.keys(right)])].sort();
      const balanced = elements.every(el => (left[el] || 0) === (right[el] || 0));
      const detail = elements.map(el => el + ': ' + (left[el] || 0) + ' → ' + (right[el] || 0)).join(', ');
      return { balanced, note: (balanced ? 'BALANCED: ' : 'UNBALANCED: ') + detail + '. Counts atoms only; it does not verify reaction chemistry or feasibility.' };
    } catch (_) { return { unsupported: true, note: 'NOT CHECKED — formula format is outside the supported simple neutral-formula parser (charges, hydrates and complex notation are not supported).' }; }
  };

  const checkPhysicsFormula = (claim) => {
    const checker = window.SAMJHOPhysicsChecker;
    return checker && typeof checker.check === 'function' ? checker.check(claim) : null;
  };

  const checkBiologyClaim = (claim) => {
    const checker = window.SAMJHOBiologyChecker;
    return checker && typeof checker.check === 'function' ? checker.check(claim) : null;
  };
  const checkCalendarClaim = (claim) => {
    const checker = window.SAMJHOCalendarChecker;
    return checker && typeof checker.check === 'function' ? checker.check(claim) : null;
  };
  const checkFinanceClaim = (claim) => {
    const checker = window.SAMJHOFinanceChecker;
    return checker && typeof checker.check === 'function' ? checker.check(claim) : null;
  };

  const warningSignals = (s) => {
    const hits = [];
    if (/\b(always|never|all|none|everyone|guaranteed|100%|impossible)\b/i.test(s)) hits.push('Absolute wording needs careful qualification.');
    if (/\b(proves?|therefore|hence|because)\b/i.test(s)) hits.push('Check whether the evidence actually supports the conclusion.');
    if (/\b(according to|study|research|report|expert|scientists?)\b/i.test(s)) hits.push('A source is implied; identify and inspect the original source.');
    if (/\d/.test(s)) hits.push('Check units, dates, context and the calculation independently.');
    return hits;
  };
  const reportFor = (claim, index, style, selectedDomain) => {
    const domain = selectedDomain && selectedDomain !== 'auto' ? selectedDomain : classify(claim);
    const signals = warningSignals(claim);
    const numericCheck = checkNumericEquation(claim);
    const chemistryCheck = domain === 'Chemistry' ? checkChemicalEquation(claim) : null;
    const physicsCheck = domain === 'Physics' ? checkPhysicsFormula(claim) : null;
    const biologyCheck = domain === 'Biology' ? checkBiologyClaim(claim) : null;
    const calendarCheck = domain === 'Calendar' ? checkCalendarClaim(claim) : null;
    const financeCheck = domain === 'Finance / numbers' ? checkFinanceClaim(claim) : null;
    const intro = style === 'easy' ? 'Simple view' : style === 'debate' ? 'Counter-view' : style === 'brief' ? 'Quick brief' : 'Forensic review';
    const counter = style === 'debate'
      ? 'What reliable evidence would challenge this claim? Are there exceptions or alternative explanations?'
      : 'What is the original source? What conditions, units, dates or exceptions could change the meaning?';
    return {
      title: 'Claim ' + (index + 1),
      claim,
      domain,
      sections: [
        [intro, claim],
        ['Checks available here', chemistryCheck ? chemistryCheck.note : physicsCheck ? physicsCheck.note : biologyCheck ? biologyCheck.note : calendarCheck ? calendarCheck.note : financeCheck ? financeCheck.note : numericCheck ? numericCheck.note + ' This checks only a simple numeric equality, not the wider claim.' : 'No supported numeric equality, Physics identity or chemical equation check was detected. Local text inspection only; no external source or independent expert review was contacted.'],
        ['Initial signals', signals.length ? signals.join(' ') : 'No obvious wording signal was detected. This is not evidence that the claim is correct.'],
        ['Source & quotation check', 'NOT RUN — a live source connection is not configured.'],
        ['Counter-examination', counter],
        ['Current assessment', chemistryCheck && chemistryCheck.unsupported ? 'UNVERIFIED — chemical notation is outside the supported checker.' : chemistryCheck && !chemistryCheck.balanced ? 'ATOM COUNT MISMATCH — the equation is not balanced. This does not judge whether the reaction itself is valid.' : chemistryCheck && chemistryCheck.balanced ? 'ATOM COUNTS MATCH — equation is balanced by atom count only; the wider chemistry claim remains unverified.' : physicsCheck && !physicsCheck.supported ? 'UNVERIFIED — Physics formula is outside the supported identity checker.' : physicsCheck && physicsCheck.valid ? 'FORMULA STRUCTURE MATCH — supported speed/distance/time identity only; values, units and wider claim remain unverified.' : biologyCheck && !biologyCheck.valid ? 'BIOLOGY CHECK MISMATCH — the supported DNA rule/sequence does not match.' : biologyCheck && biologyCheck.valid ? 'BIOLOGY RULE MATCH — only the supported DNA base-pairing rule/sequence was checked.' : calendarCheck && !calendarCheck.valid ? 'CALENDAR MISMATCH — the supported date or weekday check failed.' : calendarCheck && calendarCheck.valid ? 'CALENDAR MATCH — the Gregorian date and weekday match.' : financeCheck && !financeCheck.valid ? 'FINANCE CALCULATION MISMATCH — the supported simple-interest arithmetic does not match.' : financeCheck && financeCheck.valid ? 'FINANCE CALCULATION MATCH — supported simple-interest arithmetic only; terms and real-world suitability remain unverified.' : numericCheck && !numericCheck.equal ? 'NUMERIC MISMATCH DETECTED — this equation is arithmetically inconsistent. The wider claim remains unverified.' : 'UNVERIFIED — evidence is insufficient in this local prototype. Do not treat this as a true/false verdict.']
      ]
    };
  };
  const render = (reports) => {
    const host = $('#auditOutput');
    host.replaceChildren();
    const heading = document.createElement('div');
    heading.className = 'audit-summary';
    heading.textContent = reports.length + ' claim(s) separated · No truth score generated';
    host.append(heading);
    reports.forEach((r) => {
      const card = document.createElement('article');
      card.className = 'audit-report glass';
      const h = document.createElement('h3'); h.textContent = r.title + ' · ' + r.domain; card.append(h);
      const claim = document.createElement('p'); claim.className = 'audit-claim'; claim.textContent = r.claim; card.append(claim);
      r.sections.forEach(([name, body], i) => {
        const section = document.createElement('section');
        const label = document.createElement('b'); label.textContent = (i + 1) + '. ' + name;
        const p = document.createElement('p'); p.textContent = body;
        section.append(label, p); card.append(section);
      });
      host.append(card);
    });
  };
  document.querySelectorAll('[data-audit-style]').forEach((b) => b.addEventListener('click', () => {
    state.style = b.dataset.auditStyle;
    document.querySelectorAll('[data-audit-style]').forEach(x => x.classList.toggle('selected', x === b));
  }));
  document.querySelectorAll('[data-audit-domain]').forEach((b) => b.addEventListener('click', () => {
    state.domain = b.dataset.auditDomain;
    document.querySelectorAll('[data-audit-domain]').forEach(x => x.classList.toggle('selected', x === b));
    if (state.domain !== 'auto') $('#auditInput').placeholder = 'Paste a ' + state.domain + ' claim to review…';
    else $('#auditInput').placeholder = 'Paste a claim, paragraph, citation or AI answer…';
  }));
  document.querySelectorAll('[data-audit-example]').forEach((b) => b.addEventListener('click', () => {
    input.value = b.dataset.auditExample; $('#auditCount').textContent = input.value.length + ' / 3000';
  }));
  input.addEventListener('input', () => { $('#auditCount').textContent = input.value.length + ' / 3000'; });
  $('#auditRun').addEventListener('click', () => {
    const raw = input.value.trim();
    if (!raw) { $('#toast').textContent = 'Pehle claim ya paragraph paste karo.'; $('#toast').classList.add('show'); return; }
    if (raw.length > 3000) { $('#toast').textContent = 'Limit 3000 characters hai.'; $('#toast').classList.add('show'); return; }
    const claims = splitClaims(raw);
    const reports = claims.map((c, i) => {
      const r = reportFor(c, i, state.style, state.domain);
      return r;
    });
    state.last = reports;
    render(reports);
    const save = { id: Date.now(), date: new Date().toISOString(), reports };
    try {
      const history = JSON.parse(localStorage.getItem('samjho-audit-archive') || '[]');
      history.unshift(save); localStorage.setItem('samjho-audit-archive', JSON.stringify(history.slice(0, 30))); $('#auditArchiveSearch').dispatchEvent(new Event('input'));
    } catch (_) {}
  });
  $('#auditClear').addEventListener('click', () => { input.value = ''; $('#auditCount').textContent = '0 / 3000'; $('#auditOutput').replaceChildren(); state.last = null; });
  $('#auditExport').addEventListener('click', () => {
    if (!state.last) { $('#toast').textContent = 'Pehle audit run karo.'; $('#toast').classList.add('show'); return; }
    const text = state.last.map(r => r.title + ' — ' + r.domain + '\nClaim: ' + r.claim + '\n' + r.sections.map((s,i) => (i+1)+'. '+s[0]+'\n'+s[1]).join('\n')).join('\n\n----------------\n\n');
    const blob = new Blob([text], {type:'text/plain'});
    const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = 'samjho-audit-report.txt'; a.click(); URL.revokeObjectURL(url);
  });
  $('#auditArchiveSearch').addEventListener('input', () => {
    const q = $('#auditArchiveSearch').value.toLowerCase();
    let history = []; try { history = JSON.parse(localStorage.getItem('samjho-audit-archive') || '[]'); } catch (_) {}
    const host = $('#auditArchiveList'); host.replaceChildren();
    history.filter(x => JSON.stringify(x.reports).toLowerCase().includes(q)).slice(0, 10).forEach(x => {
      const b = document.createElement('button'); b.className = 'archive-item'; b.textContent = new Date(x.date).toLocaleString() + ' · ' + x.reports.length + ' claim(s)';
      b.addEventListener('click', () => { state.last = x.reports; render(x.reports); });
      host.append(b);
    });
  });
  $('#auditArchiveSearch').dispatchEvent(new Event('input'));
})();