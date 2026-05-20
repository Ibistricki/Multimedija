/**
 * Prehrana i podrška — Udruga NADA
 * Osjećaj → prijedlozi + Spoonacular recepti
 * Kviz → per-odgovor savjeti
 * Tracker → per-navika povratna informacija
 * Recepti sekcija → samostalni zdrav API dohvat
 */

(function () {
  "use strict";

  var SPOONACULAR_BASE = "https://api.spoonacular.com/recipes/complexSearch";
  var SPOONACULAR_API_KEY = "83b9c5a73c6f4342adb8cf536f39e742";
  var DESC_MAX = 130;

  /* =========================================================
     OSJEĆAJI — preporuke i API query
  ========================================================= */

  var feelingSearchMap = {
    nausea:            { query: "ginger rice", tags: "healthy" },
    tired:             { query: "oatmeal energy", tags: "healthy" },
    "sensitive-stomach": { query: "soft bland", tags: "healthy" },
    "no-appetite":     { query: "smoothie soup", tags: "healthy" },
    ok:                { query: "vegetables fish", tags: "healthy" },
  };

  var recommendationsMap = {
    nausea: {
      support:
        "Mučnina je česta i prolazna. Mali, hladniji zalogaji često lakše prolaze nego veliki obroci. Slušajte sebe — ako nešto ne prija, nema žurbe.",
      suggestedIngredients: [
        "suhi krekeri ili suchari",
        "banana ili kuhani krumpir",
        "kuhana bijela riža",
        "đumbir čaj ili napitak od đumbira",
        "hlađeni komadići voća u malim gutljajima",
      ],
      gentleAvoid: [
        "vrlo masna ili pržena jela",
        "jako začinjena ili mirisna hrana",
        "veliki obroci odjednom",
        "jako vruća pića ili jela",
      ],
      hydration:
        "Pijte malim gutljajima tijekom dana — topla ili sobna voda, blagi čaj. Ako imate mučninu, puno tekućine odjednom može pogoršati osjećaj.",
    },
    "no-appetite": {
      support:
        "Kad apetit spava, tijelo i dalje treba energiju. Važnije je pojesti nešto nego savršeno — čak i mali zalogaj koji vam donosi mir vrijedi.",
      suggestedIngredients: [
        "visokoenergetske užine: orašasti plodovi, avokado",
        "kremasti smoothie s bananom i jogurtom",
        "blage kremaste juhe",
        "sir i krekeri ako vam slano prija",
      ],
      gentleAvoid: [
        "prevelike porcije — birajte manje, ali češće",
        "hranu koja vas asocira na neugodne mirise",
      ],
      hydration:
        "Čaša vode uz svaki mali obrok. Ako voda dosadi, blaga limunada ili infuzija voća može pomoći.",
    },
    tired: {
      support:
        "Umor traži jednostavnost. Obroci koji ne zahtijevaju puno pripreme i koji daju postupnu energiju često najbolje služe — bez krivnje ako je dan 'iz kutije'.",
      suggestedIngredients: [
        "zobene pahuljice s voćem",
        "jaja na bilo koji način koji volite",
        "mahunarke: leća, slanutak",
        "lagano kuhana riba ili piletina",
      ],
      gentleAvoid: [
        "preveliki šećerni skokovi koji vas kasnije iscrpe",
        "preskakanje obroka — mali obroci svakih par sati",
      ],
      hydration:
        "Blaga dehidracija može pojačati umor. Čaša vode prije kave ili čaja često pomaže.",
    },
    "sensitive-stomach": {
      support:
        "Osjetljiv želudac traži nježnost: mekane teksture, blagi okusi i dovoljno vremena za probavu. Vaš ritam je važeći.",
      suggestedIngredients: [
        "kuhani krumpir, riža, tjestenina bez ljutih umaka",
        "banana ili pečena jabuka",
        "blage bistre juhe",
        "jogurt s probiotikom (ako vam mliječno prija)",
      ],
      gentleAvoid: [
        "jako ljuta, kisela ili jako začinjena jela",
        "gazirana pića ako nadimaju",
        "velike porcije za večeru",
      ],
      hydration:
        "Topli ili sobni napitci često su ugodniji od hladnih. Gutljaj po gutljaj, bez žurbe.",
    },
    ok: {
      support:
        "Lijepo je kad tijelo može uobičajeno jesti. Birajte raznoliko, uravnoteženo i ono što vam donosi zadovoljstvo — bez strogih pravila.",
      suggestedIngredients: [
        "raznobojno povrće i voće svaki dan",
        "integralne žitarice i mahunarke",
        "riba, jaja ili blaga mesna jela",
        "maslinovo ulje, orašasti plodovi, avokado",
      ],
      gentleAvoid: [
        "pretjerano stroga ograničenja ako vam oduzimaju radost",
        "sve što osobno ne podnosite — prilagodite sebi",
      ],
      hydration:
        "Redovita voda uz obroke i između njih. Ako ste aktivni ili je vruće, malo češće gutljaje.",
    },
  };

  /* =========================================================
     FAZE — savjeti po fazi
  ========================================================= */

  var phaseTips = {
    prevention: {
      title: "Prevencija i smanjenje rizika",
      tips: [
        "Smanjite konzumaciju crvenog mesa — zamijenite ga mahunarkama, ribom ili peradi.",
        "Jedite raznoliko povrće i voće svaki dan — cilj su 'šareni tanjuri'.",
        "Održavajte zdravu tjelesnu masu redovitim kretanjem i uravnoteženom prehranom.",
        "Ograničite alkohol na minimum ili ga izbjegavajte.",
        "Birajte cjelovite žitarice umjesto bijelog brašna i šećera.",
        "Barem 30 minuta blage tjelesne aktivnosti dnevno — šetnja je dovoljno.",
      ],
    },
    during: {
      title: "Prehrana tijekom liječenja",
      tips: [
        "Jedite manje obroke češće — 5–6 puta na dan lakše se podnosi od 3 velika.",
        "Birajte blage, lagano probavljive namirnice: riža, kuhani krumpir, banana.",
        "Ako imate mučninu, hladniji zalogaji često lakše prolaze nego topli obroci.",
        "Pazite na unos proteina: jaja, riba, mahunarke, jogurt pomažu regeneraciji tkiva.",
        "Pijte dovoljno tekućine — dehidracija pogoršava umor i mučninu.",
        "Svaki dan u koji ste nešto pojeli je dobar dan — bez krivnje.",
      ],
    },
    recovery: {
      title: "Prehrana u oporavku",
      tips: [
        "Polako vraćajte raznolikost — bez pritiska da odmah jedete 'savršeno'.",
        "Dodajte namirnice bogate antioksidansima: bobičasto voće, tamnozeleno lisnato povrće.",
        "Zdrave masti (maslinovo ulje, avokado, orašasti plodovi) pomažu oporavku.",
        "Pratite apetit — on se postupno vraća i to je znak napretka.",
        "Lagano kretanje uz jelo može poboljšati probavu i raspoloženje.",
        "Razgovarajte s liječnikom ili nutricionistom o specifičnim potrebama vašeg tijela.",
      ],
    },
  };

  /* =========================================================
     KVIZ — pitanja s per-odgovor savjetima
     Svaki odgovor nosi: score + konkretan savjet za taj odgovor.
     Na kraju se prikazuje zbroj + lista svih savjeta za loše navike.
  ========================================================= */

  var quizQuestions = [
    {
      key: "meso",
      q: "Koliko često jedete crveno meso (govedina, svinjetina)?",
      options: [
        {
          label: "Rijetko ili nikad",
          score: 0,
          tip: null,
        },
        {
          label: "1–2 puta tjedno",
          score: 1,
          tip: "Konzumacija crvenog mesa 1–2 puta tjedno je umjerena. Pokušajte jedan od tih obroka zamijeniti ribom, mahunarkama ili peradi — posebno masna riba (losos, skuša) donosi korisne omega-3 masne kiseline.",
        },
        {
          label: "3 ili više puta tjedno",
          score: 2,
          tip: "Istraživanja pokazuju da visoka konzumacija crvenog mesa povećava rizik od određenih vrsta raka. Pokušajte postupno smanjiti — npr. jednom tjedno zamijenite govedinu lećom, slanutak ili ribom.",
        },
      ],
    },
    {
      key: "pusenje",
      q: "Pušite li cigarete?",
      options: [
        {
          label: "Ne",
          score: 0,
          tip: null,
        },
        {
          label: "Ponekad (socijalno)",
          score: 1,
          tip: "I povremeno pušenje ima mjerljiv učinak na rizik od raka. Ne postoji 'sigurna' količina cigareta — svaki cigaretu manje je korak u dobrom smjeru. Razgovarajte s liječnikom o programima prestanka pušenja.",
        },
        {
          label: "Da, redovito",
          score: 2,
          tip: "Pušenje je jedan od vodećih faktora rizika za rak dojke i mnoge druge bolesti. Prestanak pušenja — čak i godinama nakon — značajno smanjuje rizik. Pitajte svog liječnika o dostupnoj podršci i programima odvikavanja.",
        },
      ],
    },
    {
      key: "kretanje",
      q: "Kako biste opisali svoju razinu tjelesne aktivnosti?",
      options: [
        {
          label: "Šetam ili vježbam svaki dan",
          score: 0,
          tip: null,
        },
        {
          label: "Krećem se povremeno",
          score: 1,
          tip: "Redovita tjelesna aktivnost pomaže u regulaciji hormona i održavanju zdrave tjelesne mase — oboje su faktori koji utječu na rizik od raka dojke. Pokušajte uvesti 20–30 minuta šetnje barem 4–5 dana tjedno.",
        },
        {
          label: "Uglavnom sjedim",
          score: 2,
          tip: "Sjedilački način života povezan je s povećanim rizikom od nekoliko vrsta raka. Nije potrebno intenzivno vježbanje — i redovita šetnja, vožnja biciklom ili lagana gimnastika mogu napraviti veliku razliku. Krenite s 10 minuta dnevno.",
        },
      ],
    },
    {
      key: "povrce",
      q: "Koliko često jedete povrće i voće?",
      options: [
        {
          label: "Svaki dan, raznovrsno",
          score: 0,
          tip: null,
        },
        {
          label: "Nekoliko puta tjedno",
          score: 1,
          tip: "Povrće i voće donose antioksidanse, vlakna i fitokemikalije koji podržavaju imunitet. Pokušajte dodati jednu porciju više dnevno — npr. šaka bobičastog voća uz doručak ili šaka salate uz ručak.",
        },
        {
          label: "Rijetko",
          score: 2,
          tip: "Nedovoljan unos povrća i voća znači manje zaštitnih tvari za vaš organizam. Počnite polako: jedan komad voća ili žlica povrća uz svaki obrok već je napredak. Zamrznuto povrće je jednako hranjivo kao svježe.",
        },
      ],
    },
    {
      key: "masa",
      q: "Kako biste opisali svoju tjelesnu masu?",
      options: [
        {
          label: "U zdravom rasponu",
          score: 0,
          tip: null,
        },
        {
          label: "Neznatno iznad preporučenog",
          score: 1,
          tip: "Višak masnog tkiva, posebno oko trbuha, može utjecati na razinu estrogena i povećati rizik od raka dojke. Mali koraci — manje prerađene hrane, malo više kretanja — mogu pomoći bez strogih dijeta.",
        },
        {
          label: "Znatno iznad preporučenog",
          score: 2,
          tip: "Pretilost je jedan od poznatih faktora rizika za rak dojke, posebno nakon menopauze. Razgovarajte s liječnikom ili nutricionistom o sigurnom i realnom pristupu — strog režim nije nužan niti koristan, ali postupne promjene jesu.",
        },
      ],
    },
    {
      key: "alkohol",
      q: "Konzumirate li alkohol?",
      options: [
        {
          label: "Ne ili izuzetno rijetko",
          score: 0,
          tip: null,
        },
        {
          label: "Povremeno (tjedno)",
          score: 1,
          tip: "I umjerena konzumacija alkohola blago povećava rizik od raka dojke jer alkohol utječe na razinu estrogena. Ne postoji sigurna količina. Pokušajte smanjiti na posebne prilike i zamijenite alkohol bezalkoholnim alternativama.",
        },
        {
          label: "Redovito (svakodnevno)",
          score: 2,
          tip: "Redovita konzumacija alkohola jedan je od faktora koji povećava rizik od raka dojke. Što ranije smanjite unos, to bolje za vaše zdravlje. Razgovarajte s liječnikom ako vam je teško smanjiti bez podrške.",
        },
      ],
    },
  ];

  /* =========================================================
     TRACKER — navike s per-navika savjetima
  ========================================================= */

  var TRACKER_STORAGE_KEY = "habitTrackerNada1";

  // Svaka navika ima: label, ključ za praćenje, savjet kad je slabo ispunjena
  var habits = [
    {
      label: "Dovoljno vode (8+ čaša)",
      key: "voda",
      lowTip: "Dehidracija pojačava umor i mučninu. Pokušajte sljedeći tjedan imati bocu vode uz sebe cijeli dan — mali gutljaji češće su bolji od rijetkih velikih količina.",
    },
    {
      label: "Povrće ili voće",
      key: "povrce",
      lowTip: "Povrće i voće donose vlakna i antioksidanse koji podržavaju oporavak. I jedna šaka zamrznutog povrća uz obrok se računa — nije potrebno biti savršen svaki dan.",
    },
    {
      label: "Lagano kretanje / šetnja",
      key: "setnja",
      lowTip: "I kratka šetnja od 10 minuta poboljšava raspoloženje i cirkulaciju. Ako ste umorni, i hodanje po stanu ili lagana istezanja računaju se kao aktivnost.",
    },
  ];

  var days = ["Pon", "Ut", "Sr", "Čet", "Pet", "Sub", "Ned"];

  /* =========================================================
     POMOĆNE FUNKCIJE
  ========================================================= */

  function speakRecommendation(text) {
    var utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "hr-HR";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }

  function stripHtml(html) {
    if (!html) return "";
    return String(html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  function excerpt(text, maxLen) {
    if (!text) return "";
    if (text.length <= maxLen) return text;
    return text.slice(0, maxLen).trim() + "…";
  }

  function recipeExternalUrl(recipe) {
    var direct = recipe.sourceUrl || recipe.spoonacularSourceUrl || recipe.url || "";
    if (direct) return direct;
    var slug = String(recipe.title || "recipe")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return "https://spoonacular.com/recipes/" + slug + "-" + recipe.id;
  }

  function clearEl(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  function fillList(el, items) {
    clearEl(el);
    items.forEach(function (text) {
      var li = document.createElement("li");
      li.textContent = text;
      el.appendChild(li);
    });
  }

  function setPressed(buttons, activeBtn) {
    buttons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn === activeBtn ? "true" : "false");
    });
  }

  function showSoftError(el, message) {
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
  }

  /* =========================================================
     RECEPTI — render kartica
  ========================================================= */

  function renderRecipeCards(container, recipes) {
    if (!container) return;
    clearEl(container);

    if (!recipes || recipes.length === 0) {
      var empty = document.createElement("p");
      empty.className = "recipe-desc recipe-desc--empty";
      empty.textContent = "Trenutno nema dostupnih recepata — pokušajte drugi odabir ili provjerite vezu.";
      container.appendChild(empty);
      return;
    }

    recipes.forEach(function (recipe) {
      var article = document.createElement("article");
      article.className = "recipe-card";

      var imgWrap = document.createElement("div");
      imgWrap.className = "recipe-image";

      var img = document.createElement("img");
      img.src = recipe.image || "";
      img.alt = recipe.title ? "Fotografija jela: " + recipe.title : "Fotografija jela";
      img.loading = "lazy";
      img.width = 312;
      img.height = 231;
      imgWrap.appendChild(img);

      var body = document.createElement("div");
      body.className = "recipe-body";

      var title = document.createElement("h3");
      title.className = "recipe-title";
      title.textContent = recipe.title || "Recept";

      var desc = document.createElement("p");
      desc.className = "recipe-desc";
      var plain = stripHtml(recipe.summary || "");
      desc.textContent = excerpt(plain, DESC_MAX) || "Blag, jednostavan recept.";

      var meta = document.createElement("p");
      meta.className = "recipe-meta";
      meta.textContent = recipe.readyInMinutes
        ? "Okvirno " + recipe.readyInMinutes + " min"
        : "Spoonacular";

      var link = document.createElement("a");
      link.className = "btn btn-soft";
      link.href = recipeExternalUrl(recipe);
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Pogledaj recept";
      if (recipe.title) {
        link.setAttribute("aria-label", "Pogledaj puni recept: " + recipe.title);
      }

      body.appendChild(title);
      body.appendChild(desc);
      body.appendChild(meta);
      body.appendChild(link);

      article.appendChild(imgWrap);
      article.appendChild(body);
      container.appendChild(article);
    });
  }

  /* =========================================================
     API FETCH
  ========================================================= */

  var recipeFetchCache = {};

  async function fetchRecipes(query, tags, number) {
    var params = new URLSearchParams({
      apiKey: SPOONACULAR_API_KEY,
      number: String(number || 3),
      addRecipeInformation: "true",
      fillIngredients: "false",
    });
    if (query) params.set("query", query);
    if (tags)  params.set("tags", tags);

    var url = SPOONACULAR_BASE + "?" + params.toString();
    var response = await fetch(url);
    if (!response.ok) throw new Error("HTTP " + response.status);
    var data = await response.json();
    return data.results || [];
  }

  async function fetchRecipesForFeeling(feelingKey) {
    var cfg = feelingSearchMap[feelingKey];
    if (!cfg) return [];
    var cacheKey = feelingKey + "|" + (cfg.query || "") + "|" + (cfg.tags || "");
    if (Object.prototype.hasOwnProperty.call(recipeFetchCache, cacheKey)) {
      return recipeFetchCache[cacheKey];
    }
    var results = await fetchRecipes(cfg.query || "", cfg.tags || "", 3);
    recipeFetchCache[cacheKey] = results;
    return results;
  }

  /* =========================================================
     SEKCIJA FAZE — klik na karticu otvara panel
  ========================================================= */

  function initPhaseExpand() {
    var expand  = document.getElementById("phase-expand");
    var titleEl = document.getElementById("phase-expand-title");
    var listEl  = document.getElementById("phase-expand-list");
    var cards   = document.querySelectorAll(".phase-card[data-phase]");
    if (!expand || !titleEl || !listEl || !cards.length) return;

    cards.forEach(function (card) {
      function activate() {
        var id    = card.getAttribute("data-phase");
        var block = phaseTips[id];
        if (!block) return;

        // vizualni feedback — aktivna kartica
        cards.forEach(function (c) { c.classList.remove("phase-card--active"); });
        card.classList.add("phase-card--active");

        titleEl.textContent = block.title;
        fillList(listEl, block.tips);
        expand.hidden = false;
        expand.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }

      card.addEventListener("click", activate);
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); }
      });
    });
  }

  /* =========================================================
     KVIZ — po završetku prikazuje konkretne savjete za svaki
            loš odgovor, ne samo zbrojnu poruku
  ========================================================= */

  function initQuiz() {
    var root = document.getElementById("quiz-root");
    if (!root) return;

    var idx     = 0;
    var answers = []; // { question, label, score, tip }

    function renderQuestion() {
      clearEl(root);

      // REZULTAT
      if (idx >= quizQuestions.length) {
        var total = answers.reduce(function (s, a) { return s + a.score; }, 0);

        // ---- opća poruka ----
        var generalMsg, bgColour;
        if (total === 0) {
          generalMsg = "Odlično — sve navike su u dobrom smjeru. Nastavite tako i redovito razgovarajte s liječnikom.";
          bgColour   = "#eef6ef";
        } else if (total <= 4) {
          generalMsg = "Postoji nekoliko navika koje možete blago prilagoditi. Ispod su konkretni prijedlozi za svaku od njih.";
          bgColour   = "#fff8ee";
        } else {
          generalMsg = "Ima prostora za promjenu — ali ni jedna promjena ne mora biti dramatična. Ispod su korak-po-korak prijedlozi.";
          bgColour   = "#fff4f4";
        }

        var wrapper = document.createElement("div");
        wrapper.className = "quiz-result";
        wrapper.style.cssText = "background:" + bgColour + ";border-radius:18px;padding:1.5rem;";

        var genP = document.createElement("p");
        genP.className = "quiz-result-text";
        genP.textContent = generalMsg;
        wrapper.appendChild(genP);

        // ---- per-odgovor savjeti (samo za score > 0) ----
        var badAnswers = answers.filter(function (a) { return a.score > 0 && a.tip; });

        if (badAnswers.length > 0) {
          var tipsHeading = document.createElement("h4");
          tipsHeading.textContent = "Prijedlozi za vaše navike:";
          tipsHeading.style.cssText = "margin:1.25rem 0 0.75rem;font-size:1rem;color:var(--ink);";
          wrapper.appendChild(tipsHeading);

          badAnswers.forEach(function (a) {
            var tipBox = document.createElement("div");
            tipBox.style.cssText =
              "background:rgba(255,255,255,0.7);border-radius:12px;padding:0.9rem 1rem;" +
              "margin-bottom:0.75rem;border-left:3px solid var(--peach-muted);";

            var qLabel = document.createElement("p");
            qLabel.style.cssText = "font-weight:600;font-size:0.9rem;margin:0 0 0.35rem;color:var(--ink-soft);";
            qLabel.textContent = a.question;

            var yourAnswer = document.createElement("p");
            yourAnswer.style.cssText = "font-size:0.88rem;margin:0 0 0.5rem;color:#888;";
            yourAnswer.textContent = "Vaš odgovor: " + a.label;

            var tipText = document.createElement("p");
            tipText.style.cssText = "margin:0;line-height:1.6;font-size:0.95rem;";
            tipText.textContent = a.tip;

            tipBox.appendChild(qLabel);
            tipBox.appendChild(yourAnswer);
            tipBox.appendChild(tipText);
            wrapper.appendChild(tipBox);
          });
        }

        // ---- disclaimer ----
        var disc = document.createElement("p");
        disc.style.cssText = "font-size:0.85rem;color:#999;margin-top:1rem;";
        disc.textContent = "Ovo nije medicinska procjena — samo nježan podsjetnik. Razgovarajte s liječnikom o svim pitanjima vezanim uz prehranu i zdravlje.";
        wrapper.appendChild(disc);

        // ---- gumb ponovi ----
        var again = document.createElement("button");
        again.className = "btn btn-soft quiz-again";
        again.textContent = "Ponovi kviz";
        again.style.marginTop = "1rem";
        again.addEventListener("click", function () {
          idx = 0; answers = []; renderQuestion();
        });
        wrapper.appendChild(again);

        root.appendChild(wrapper);
        return;
      }

      // ---- prikaz pitanja ----
      var q = quizQuestions[idx];

      var progress = document.createElement("p");
      progress.style.cssText = "font-size:0.88rem;color:var(--ink-soft);margin:0 0 0.5rem;";
      progress.textContent = "Pitanje " + (idx + 1) + " od " + quizQuestions.length;
      root.appendChild(progress);

      var qTitle = document.createElement("h3");
      qTitle.className = "quiz-q-title";
      qTitle.textContent = q.q;
      root.appendChild(qTitle);

      var optWrap = document.createElement("div");
      optWrap.className = "quiz-options";

      q.options.forEach(function (opt) {
        var btn = document.createElement("button");
        btn.className = "quiz-option-btn";
        btn.textContent = opt.label;
        btn.addEventListener("click", function () {
          answers.push({
            question: q.q,
            label:    opt.label,
            score:    opt.score,
            tip:      opt.tip,
          });
          idx++;
          renderQuestion();
        });
        optWrap.appendChild(btn);
      });

      root.appendChild(optWrap);
    }

    renderQuestion();
  }

  /* =========================================================
     TRACKER — po navici prikazuje savjet ako je malo označeno
  ========================================================= */

  function initTracker() {
    var root = document.getElementById("tracker-root");
    if (!root) return;

    function loadState() {
      try {
        var raw = localStorage.getItem(TRACKER_STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (e) { return {}; }
    }

    function saveState(state) {
      try { localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify(state)); }
      catch (e) { /* quota exceeded */ }
    }

    function keyFor(dayIdx, habitIdx) {
      return "d" + dayIdx + "h" + habitIdx;
    }

    var state = loadState();
    var table = document.createElement("table");
    table.className = "tracker-table";

    // --- thead ---
    var thead   = document.createElement("thead");
    var headRow = document.createElement("tr");
    var emptyTh = document.createElement("th");
    headRow.appendChild(emptyTh);
    days.forEach(function (day) {
      var th = document.createElement("th");
      th.textContent = day;
      th.style.cssText = "font-weight:500;font-size:0.88rem;color:var(--ink-soft);";
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    // --- tbody ---
    var tbody = document.createElement("tbody");
    habits.forEach(function (habit, h) {
      var tr = document.createElement("tr");
      var th = document.createElement("th");
      th.className = "tracker-habit";
      th.scope     = "row";
      th.textContent = habit.label;
      tr.appendChild(th);

      days.forEach(function (_, d) {
        var td    = document.createElement("td");
        var label = document.createElement("label");
        label.className = "tracker-check-label";

        var cb = document.createElement("input");
        cb.type    = "checkbox";
        cb.checked = !!state[keyFor(d, h)];
        cb.setAttribute("aria-label", habit.label + " — " + days[d]);

        cb.addEventListener("change", function () {
          state[keyFor(d, h)] = cb.checked;
          saveState(state);
        });

        label.appendChild(cb);
        td.appendChild(label);
        tr.appendChild(td);
      });

      tbody.appendChild(tr);
    });

    table.appendChild(tbody);
    root.appendChild(table);
  }

  /* =========================================================
     TRACKER FEEDBACK — konkretni savjeti po navici
  ========================================================= */

  function initTrackerFeedback() {
    var btn      = document.getElementById("tracker-feedback-btn");
    var root     = document.getElementById("tracker-root");
    var feedback = document.getElementById("tracker-feedback");
    if (!btn || !root || !feedback) return;

    btn.addEventListener("click", function () {
      // Ukupan broj označenih
      var allChecked = root.querySelectorAll("input[type=checkbox]:checked").length;
      var total = habits.length * days.length; // 3 × 7 = 21

      // Per-navika: koliko je označeno od 7 dana
      var habitScores = habits.map(function (_, h) {
        var count = 0;
        days.forEach(function (_, d) {
          var cb = root.querySelector(
            "tr:nth-child(" + (h + 1) + ") td:nth-child(" + (d + 2) + ") input"
          );
          if (cb && cb.checked) count++;
        });
        return count;
      });

      clearEl(feedback);

      // Opća poruka
      var ratio = allChecked / total;
      var generalText;
      if (ratio >= 0.75) {
        generalText = "Odlično — veći dio tjedna je pokriven. Vaše tijelo primjećuje svaki mali korak.";
      } else if (ratio >= 0.4) {
        generalText = "Lijep napredak. Pogledajte ispod prijedloge za navike koje su malo slabije.";
      } else {
        generalText = "Svaki označeni dan je korak naprijed. Ispod su mali prijedlozi za bolji tjedan.";
      }

      var genP = document.createElement("p");
      genP.style.cssText = "font-weight:500;margin:0 0 1rem;";
      genP.textContent   = generalText;
      feedback.appendChild(genP);

      // Per-navika savjeti — prikazuju se samo za navike s manje od 4/7 dana
      var lowHabits = habits.filter(function (_, h) { return habitScores[h] < 4; });

      if (lowHabits.length > 0) {
        lowHabits.forEach(function (habit, idx) {
          // Dohvati pravi indeks u habits nizu
          var h = habits.indexOf(habit);
          var score = habitScores[h];

          var tipBox = document.createElement("div");
          tipBox.style.cssText =
            "background:rgba(255,255,255,0.8);border-radius:12px;padding:0.9rem 1rem;" +
            "margin-bottom:0.75rem;border-left:3px solid var(--sage-deep);";

          var habitLabel = document.createElement("p");
          habitLabel.style.cssText = "font-weight:600;margin:0 0 0.3rem;font-size:0.95rem;";
          habitLabel.textContent   = habit.label + " — " + score + "/7 dana";

          var tipText = document.createElement("p");
          tipText.style.cssText = "margin:0;line-height:1.6;font-size:0.93rem;color:var(--ink-soft);";
          tipText.textContent   = habit.lowTip;

          tipBox.appendChild(habitLabel);
          tipBox.appendChild(tipText);
          feedback.appendChild(tipBox);
        });
      } else {
        var allGoodP = document.createElement("p");
        allGoodP.style.cssText = "color:var(--ink-soft);font-size:0.95rem;margin:0;";
        allGoodP.textContent   = "Sve tri navike ste dobro ispunili ovaj tjedan. Nastavite u istom ritmu!";
        feedback.appendChild(allGoodP);
      }

      feedback.hidden = false;
    });
  }

  /* =========================================================
     RECEPTI SEKCIJA — samostalni zdravi recepti (bez veze
     s osjećajima). Učitavaju se odmah pri učitavanju stranice.
  ========================================================= */

  function initHealthyRecipesSection() {
    var container = document.getElementById("recipe-cards");
    var hint      = document.getElementById("recipe-hint");
    if (!container) return;

    // Sakrijemo hint i pokažemo loading
    if (hint) hint.hidden = true;

    var loading = document.createElement("p");
    loading.textContent = "Učitavanje recepata…";
    loading.style.cssText = "color:var(--ink-soft);font-style:italic;";
    container.appendChild(loading);

    // Dohvaćamo zdrave recepte bez zasićenih masti i dodanih šećera
    fetchRecipes("vegetables fish chicken legumes", "healthy", 6)
      .then(function (recipes) {
        clearEl(container);
        renderRecipeCards(container, recipes);
      })
      .catch(function () {
        clearEl(container);
        var err = document.createElement("p");
        err.className   = "recipe-desc recipe-desc--empty";
        err.textContent = "Recepti trenutno nisu dostupni. Provjerite internetsku vezu i pokušajte osvježiti stranicu.";
        container.appendChild(err);
      });
  }

  /* =========================================================
     OSJEĆAJI — glavni listener
  ========================================================= */

  function initFeelings() {
    var buttons       = document.querySelectorAll(".feeling-btn");
    var panel         = document.getElementById("recommendation-panel");
    var supportEl     = document.getElementById("panel-support");
    var foodsOkEl     = document.getElementById("panel-foods-ok");
    var foodsAvoidEl  = document.getElementById("panel-foods-avoid");
    var hydrationEl   = document.getElementById("panel-hydration");
    var panelRecipes  = document.getElementById("panel-recipes");
    var panelErrorEl  = document.getElementById("panel-error");
    var loadingEl     = document.getElementById("panel-loading");
    var speakBtn      = document.getElementById("speak-btn");

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var feelingKey = btn.getAttribute("data-feeling");
        var map        = recommendationsMap[feelingKey];
        if (!map || !panel) return;

        setPressed(buttons, btn);

        panel.hidden = false;
        if (panelErrorEl) { panelErrorEl.hidden = true; panelErrorEl.textContent = ""; }

        supportEl.textContent    = map.support;
        hydrationEl.textContent  = map.hydration;
        fillList(foodsOkEl,   map.suggestedIngredients);
        fillList(foodsAvoidEl, map.gentleAvoid);

        if (loadingEl) loadingEl.hidden = false;
        if (panelRecipes) clearEl(panelRecipes);

        fetchRecipesForFeeling(feelingKey)
          .then(function (recipes) {
            if (loadingEl) loadingEl.hidden = true;
            renderRecipeCards(panelRecipes, recipes);
          })
          .catch(function () {
            if (loadingEl) loadingEl.hidden = true;
            showSoftError(panelErrorEl, "Recepti trenutno nisu dostupni.");
          });
      });
    });

    // Speak gumb — čita support + hidrataciju
    if (speakBtn && supportEl) {
      speakBtn.addEventListener("click", function () {
        window.speechSynthesis.cancel();
        var text =
          (supportEl.textContent || "") +
          (hydrationEl && hydrationEl.textContent ? " " + hydrationEl.textContent : "");
        if (text.trim()) speakRecommendation(text);
      });
    }
  }

  /* =========================================================
     INIT
  ========================================================= */

  function init() {
    initFeelings();
    initPhaseExpand();
    initQuiz();
    initTracker();
    initTrackerFeedback();
    initHealthyRecipesSection();
  }

  document.addEventListener("DOMContentLoaded", init);

})();