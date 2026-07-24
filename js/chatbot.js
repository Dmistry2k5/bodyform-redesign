/* ============================================================
   FORMY — Bodyform Physiotherapy Smart Assistant
   ------------------------------------------------------------
   A zero-cost, zero-key assistant. It scores each message against
   a physiotherapy knowledge base and replies instantly — great for
   FAQs, services, prices, booking, hours and directions.

   >>> WANT A LIVE AI BRAIN LATER?  <<<
   Replace the body of `generateReply()` with a fetch() to a small
   serverless function (e.g. a Netlify Function calling the Claude or
   OpenAI API). Everything else — the UI, typing indicator, chips —
   already works. See the commented `askLiveAI()` stub at the bottom.
   ============================================================ */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);

  const BOOK = 'https://bodyform-physiotherapy.uk3.cliniko.com/bookings';
  const PHONE = '07700 140152';
  const ADDRESS = '19 Iveson Approach, Leeds LS16 6LJ';

  // ---- Knowledge base: each intent has trigger keywords + a reply ----
  const KB = [
    { id: 'greeting', kw: ['hi','hello','hey','morning','afternoon','evening','yo','hiya'],
      a: () => `Hi there! 👋 I'm <b>Formy</b>, the Bodyform assistant. I can help with our services, prices, booking, insurance or finding the clinic. What can I help you with?` },

    { id: 'book', kw: ['book','booking','appointment','appt','schedule','reserve','see someone','availability','available','slot'],
      a: () => `You can book online in about a minute here: <a href="${BOOK}" target="_blank" rel="noopener">Book an appointment →</a><br><br>Prefer to talk to a human? Call us on <a href="tel:+447700140152">${PHONE}</a>. We often have same-week slots. 📅` },

    { id: 'price', kw: ['price','prices','cost','how much','fee','fees','charge','pricing','pay','payment'],
      a: () => `Here's our indicative pricing:<br>• <b>Initial assessment</b> (60 min) — £55<br>• <b>Follow-up session</b> (45 min) — £45<br>• <b>Clinical Pilates</b> — £15/class<br><br>We also accept private health insurance. Ready to go? <a href="${BOOK}" target="_blank" rel="noopener">Book here →</a>` },

    { id: 'insurance', kw: ['insurance','insurer','bupa','aviva','vitality','allianz','simply health','westfield','cover','covered','private health'],
      a: () => `Yes — we work with major insurers including <b>AVIVA, BUPA, Vitality, Allianz, Simply Health</b> and <b>Westfield Health</b>. 🩺<br><br>Just bring your membership and authorisation details to your first visit. Want to check anything specific? Call <a href="tel:+447700140152">${PHONE}</a>.` },

    { id: 'services', kw: ['service','services','treat','treatment','what do you','help with','offer','physio','physiotherapy'],
      a: () => `We treat a wide range of conditions, including:<br>• Sports injuries &amp; rehabilitation 🏃<br>• Back &amp; neck pain<br>• Shoulder, elbow, hip, knee &amp; ankle<br>• MSK assessments<br>• Clinical Pilates<br>• First Contact Practitioner services<br><br>Which area is bothering you? I can point you in the right direction.` },

    { id: 'back', kw: ['back pain','lower back','spine','spinal','neck','sciatica','disc'],
      a: () => `Back and neck pain are some of the most common things we help with. 💪 A chartered physio will assess the root cause and build a hands-on treatment + rehab plan so relief actually lasts. <a href="${BOOK}" target="_blank" rel="noopener">Book an assessment →</a>` },

    { id: 'sports', kw: ['sport','sports','injury','injured','running','football','knee','acl','ankle','sprain','strain','muscle'],
      a: () => `Sports injuries are a real specialism here — Ammit gained experience alongside the Lead Physiotherapist at <b>Leeds United FC</b>. ⚽ We'll assess, treat and rebuild you stronger with a progressive rehab plan. <a href="${BOOK}" target="_blank" rel="noopener">Start your recovery →</a>` },

    { id: 'pilates', kw: ['pilates','core','strength','posture','flexibility','class','classes','amisha'],
      a: () => `Our <b>Clinical Pilates</b> with Amisha builds core strength, control and confident movement — suitable for all levels, from rehab to prevention. Classes are £15 each with block bookings available. <a href="${BOOK}" target="_blank" rel="noopener">Join a class →</a>` },

    { id: 'team', kw: ['who','team','physiotherapist','physio name','ammit','staff','qualified','experience','therapist'],
      a: () => `You'll be in expert hands:<br>• <b>Ammit</b> — Chartered Physiotherapist (qualified 2011), NHS &amp; private experience in sports injuries, orthopaedics and spinal conditions.<br>• <b>Amisha</b> — Pilates Instructor &amp; paediatric nurse with 14+ years in clinical research.<br><br>Meet them in the <a href="#team">Our Team</a> section. 👋` },

    { id: 'hours', kw: ['hour','hours','open','opening','when are you','times','close','closing'],
      a: () => `We run <b>appointment-based sessions Monday to Saturday</b>. The quickest way to see live availability is the online booking page: <a href="${BOOK}" target="_blank" rel="noopener">Check times →</a> or call <a href="tel:+447700140152">${PHONE}</a>. ⏰` },

    { id: 'location', kw: ['where','location','address','find you','directions','parking','clinic','based','map','leeds'],
      a: () => `We're at <b>${ADDRESS}</b>, in North Leeds with convenient local parking nearby. 📍 There's a map in the <a href="#contact">Contact</a> section for directions.` },

    { id: 'contact', kw: ['contact','phone','call','number','email','reach','speak','message'],
      a: () => `You can reach us on <a href="tel:+447700140152">${PHONE}</a>, drop a message via the <a href="#contact">contact form</a>, or book online: <a href="${BOOK}" target="_blank" rel="noopener">Book now →</a>. 📞` },

    { id: 'referral', kw: ['referral','refer','gp','doctor','need a referral'],
      a: () => `No GP referral needed — you can self-refer and book directly with us. 🙌 If you're claiming on private insurance, some providers ask for a referral first, so it's worth a quick check of your policy.` },

    { id: 'first', kw: ['first','wear','what happens','expect','nervous','initial','before'],
      a: () => `For your first visit, wear comfortable clothing you can move in (shorts &amp; a t-shirt are ideal). We'll talk through your history, do a full assessment, explain what's going on in plain English, and start hands-on treatment — you'll leave with a clear plan. 😊` },

    { id: 'thanks', kw: ['thank','thanks','cheers','ta','appreciate','great','awesome','perfect'],
      a: () => `You're very welcome! 💚 Anything else I can help with — or shall I get you booked in? <a href="${BOOK}" target="_blank" rel="noopener">Book online →</a>` },

    { id: 'bye', kw: ['bye','goodbye','see you','later','that\'s all','no thanks','nothing'],
      a: () => `Take care and feel better soon! 👋 Whenever you're ready, we're here at <a href="tel:+447700140152">${PHONE}</a> or online.` }
  ];

  const FALLBACK = () => `I'm not totally sure on that one, but a real person definitely can help! 💬<br>Call <a href="tel:+447700140152">${PHONE}</a> or <a href="${BOOK}" target="_blank" rel="noopener">book online</a>. You can also ask me about <b>services</b>, <b>prices</b>, <b>insurance</b>, <b>booking</b> or <b>where we are</b>.`;

  const CHIPS_DEFAULT = ['Book an appointment', 'What are your prices?', 'Do you take insurance?', 'Where are you based?'];
  const CHIPS_MORE = ['What do you treat?', 'Tell me about the team', 'Do I need a referral?', 'Opening hours'];

  // ---- Intent matching (keyword scoring) ----
  function generateReply(text) {
    const t = ' ' + text.toLowerCase().replace(/[^\w\s']/g, ' ') + ' ';
    let best = null, bestScore = 0;
    for (const intent of KB) {
      let score = 0;
      for (const k of intent.kw) {
        if (t.includes(' ' + k + ' ') || t.includes(k)) score += k.includes(' ') ? 2.2 : 1;
      }
      if (score > bestScore) { bestScore = score; best = intent; }
    }
    return bestScore >= 1 ? best.a() : FALLBACK();
  }

  // ---- UI wiring ----
  const fab = $('#chatFab'), panel = $('#chatPanel'), closeBtn = $('#chatClose');
  const bodyEl = $('#chatBody'), chips = $('#chatChips'), form = $('#chatForm'), input = $('#chatText');
  let opened = false;

  function openChat() {
    panel.classList.add('open');
    fab.style.opacity = 0; fab.style.pointerEvents = 'none';
    const badge = fab.querySelector('.badge'); if (badge) badge.style.display = 'none';
    if (!opened) {
      opened = true;
      setTimeout(() => botSay(`Hi, I'm <b>Formy</b> 👋 the Bodyform virtual assistant. How can I help you move &amp; feel better today?`), 320);
      setTimeout(() => renderChips(CHIPS_DEFAULT), 700);
    }
  }
  function closeChat() {
    panel.classList.remove('open');
    fab.style.opacity = 1; fab.style.pointerEvents = 'auto';
  }
  fab.addEventListener('click', openChat);
  closeBtn.addEventListener('click', closeChat);

  function bubble(html, who) {
    const d = document.createElement('div');
    d.className = 'msg ' + who; d.innerHTML = html;
    bodyEl.appendChild(d); bodyEl.scrollTop = bodyEl.scrollHeight;
    return d;
  }
  function botSay(html) { bubble(html, 'bot'); }
  function userSay(text) { bubble(text.replace(/</g,'&lt;'), 'user'); }

  function typing() {
    const d = document.createElement('div');
    d.className = 'chat-typing'; d.innerHTML = '<span></span><span></span><span></span>';
    bodyEl.appendChild(d); bodyEl.scrollTop = bodyEl.scrollHeight;
    return d;
  }

  function renderChips(list) {
    chips.innerHTML = '';
    list.forEach(label => {
      const b = document.createElement('button');
      b.textContent = label;
      b.addEventListener('click', () => handle(label));
      chips.appendChild(b);
    });
  }

  function handle(text) {
    if (!text.trim()) return;
    userSay(text);
    renderChips([]);                       // clear chips while thinking
    const dots = typing();
    const reply = generateReply(text);
    const delay = 500 + Math.min(reply.length * 6, 900);
    setTimeout(() => {
      dots.remove();
      botSay(reply);
      // rotate helpful chips
      setTimeout(() => renderChips(Math.random() > .5 ? CHIPS_MORE : CHIPS_DEFAULT), 250);
    }, delay);
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value; input.value = '';
    handle(v);
  });

  // open automatically the first time a visitor scrolls to the footer-ish area
  let auto = false;
  window.addEventListener('scroll', () => {
    if (auto) return;
    if (window.scrollY > document.body.scrollHeight * 0.55) {
      auto = true;
      // gentle nudge, not intrusive: just keep the badge — no auto-open
    }
  }, { passive: true });

  /* ------------------------------------------------------------
     OPTIONAL — LIVE AI UPGRADE (uncomment + deploy a function)
     ------------------------------------------------------------
  async function askLiveAI(message){
    const r = await fetch('/.netlify/functions/chat', {
      method:'POST', headers:{'Content-Type':'application/json'},
      body: JSON.stringify({ message })
    });
    const { reply } = await r.json();
    return reply;
  }
  // Then in handle(): const reply = await askLiveAI(text);
  ------------------------------------------------------------ */
})();
