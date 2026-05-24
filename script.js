/**
 * Prehrana i podrška — Udruga NADA
 * Osjećaj → prijedlozi + Spoonacular recepti
 * Kviz → per-odgovor savjeti
 * Tracker → per-navika povratna informacija
 * Recepti sekcija → samostalni zdrav API dohvat
 */

(function () {
  "use strict";

  // adresa Spoonacular API-ja i moj kljuc za pristup
  var SPOONACULAR_BASE = "https://api.spoonacular.com/recipes/complexSearch";
  var SPOONACULAR_API_KEY = "83b9c5a73c6f4342adb8cf536f39e742";

  // maksimalna duljina opisa recepta u znakovima prije nego sto ga skratim s tri tockice
  var DESC_MAX = 130;

  // ovo je mapa koja svakom osjecaju pridruzuje sto cu traziti na Spoonacular API-ju
  // query je sto pisujem u trazilicu, tags je filter
  var feelingSearchMap = {
    nausea:              { query: "ginger rice",    tags: "healthy" },
    tired:               { query: "energy", tags: "" },
    "sensitive-stomach": { query: "soft bland",     tags: "" },
    "no-appetite":       { query: "smoothie ",  tags: "" },
    ok:                  { query: "vegetables fish", tags: "healthy" },
  };

  // ovdje su svi tekstualni sadrzaji za svaki osjecaj
  // support je uvodni tekst podrske, suggestedIngredients su preporucene namirnice,
  // gentleAvoid su stvari koje treba izbjegavati, hydration je savjet za pijennje
  var recommendationsMap = {
    nausea: {
      support:
        "Mucnina je cesta i prolazna. Mali, hladniji zalogaji cesto lakse prolaze nego veliki obroci. Slusajte sebe — ako nesto ne prija, nema zurbe.",
      suggestedIngredients: [
        "suhi krekeri ili suchari",
        "banana ili kuhani krumpir",
        "kuhana bijela riza",
        "dumbir caj ili napitak od dumbira",
        "hladeni komadici voca u malim gutljajima",
      ],
      gentleAvoid: [
        "vrlo masna ili przena jela",
        "jako zacinjenia ili mirisna hrana",
        "veliki obroci odjednom",
        "jako vruca pica ili jela",
      ],
      hydration:
        "Pijte malim gutljajima tijekom dana — topla ili sobna voda, blagi caj. Ako imate mucninu, puno tekucine odjednom moze pogorsati osjecaj.",
    },
    "no-appetite": {
      support:
        "Kad apetit spava, tijelo i dalje treba energiju. Vaznije je pojesti nesto nego savrseno — cak i mali zalogaj koji vam donosi mir vrijedi.",
      suggestedIngredients: [
        "visokoenergetske uzine: orasasti plodovi, avokado",
        "kremasti smoothie s bananom i jogurtom",
        "blage kremaste juhe",
        "sir i krekeri ako vam slano prija",
      ],
      gentleAvoid: [
        "prevelike porcije — birajte manje, ali cesce",
        "hranu koja vas asocira na neugodne mirise",
      ],
      hydration:
        "Casa vode uz svaki mali obrok. Ako voda dosadi, blaga limunada ili infuzija voca moze pomoci.",
    },
    tired: {
      support:
        "Umor trazi jednostavnost. Obroci koji ne zahtijevaju puno pripreme i koji daju postupnu energiju cesto najbolje sluze — bez krivnje ako je dan iz kutije.",
      suggestedIngredients: [
        "zobene pahuljice s vocem",
        "jaja na bilo koji nacin koji volite",
        "mahunarke: leca, slanutak",
        "lagano kuhana riba ili piletina",
      ],
      gentleAvoid: [
        "preveliki secerni skokovi koji vas kasnije iscrpe",
        "preskakanje obroka — mali obroci svakih par sati",
      ],
      hydration:
        "Blaga dehidracija moze pojacati umor. Casa vode prije kave ili caja cesto pomaze.",
    },
    "sensitive-stomach": {
      support:
        "Osjetljiv zeludac trazi njeznos: mekane teksture, blagi okusi i dovoljno vremena za probavu. Vas ritam je vazeci.",
      suggestedIngredients: [
        "kuhani krumpir, riza, tjestenina bez ljutih umaka",
        "banana ili pecena jabuka",
        "blage bistre juhe",
        "jogurt s probiotikom (ako vam mlijecno prija)",
      ],
      gentleAvoid: [
        "jako ljuta, kisela ili jako zacinjenia jela",
        "gazirana pica ako nadimaju",
        "velike porcije za veceru",
      ],
      hydration:
        "Topli ili sobni napitci cesto su ugodniji od hladnih. Gutljaj po gutljaj, bez zurbe.",
    },
    ok: {
      support:
        "Lijepo je kad tijelo moze uobicajeno jesti. Birajte raznoliko, uravnotezeno i ono sto vam donosi zadovoljstvo — bez strogih pravila.",
      suggestedIngredients: [
        "raznobojno povrce i voce svaki dan",
        "integralne zitarice i mahunarke",
        "riba, jaja ili blaga mesna jela",
        "maslinovo ulje, orasasti plodovi, avokado",
      ],
      gentleAvoid: [
        "pretjerano stroga ogranicenja ako vam oduzimaju radost",
        "sve sto osobno ne podnosite — prilagodite sebi",
      ],
      hydration:
        "Redovita voda uz obroke i izmedju njih. Ako ste aktivni ili je vruce, malo cesce gutljaje.",
    },
  };

  // savjeti za svaku fazu lijecenja, prikazuju se kad korisnik klikne na karticu faze
  var phaseTips = {
    prevention: {
      title: "Prevencija i smanjenje rizika",
      tips: [
        "Smanjite konzumaciju crvenog mesa — zamijenite ga mahunarkama, ribom ili peradi.",
        "Jedite raznoliko povrce i voce svaki dan — cilj su sareni tanjuri.",
        "Odrzavajte zdravu tjelesnu masu redovitim kretanjem i uravnotezenom prehranom.",
        "Ogranicite alkohol na minimum ili ga izbjegavajte.",
        "Birajte cjelovite zitarice umjesto bijelog brasna i secera.",
        "Barem 30 minuta blage tjelesne aktivnosti dnevno — setnja je dovoljno.",
      ],
    },
    during: {
      title: "Prehrana tijekom lijecenja",
      tips: [
        "Jedite manje obroke cesce — 5 do 6 puta na dan lakse se podnosi od 3 velika.",
        "Birajte blage, lagano probavljive namirnice: riza, kuhani krumpir, banana.",
        "Ako imate mucninu, hladniji zalogaji cesto lakse prolaze nego topli obroci.",
        "Pazite na unos proteina: jaja, riba, mahunarke, jogurt pomazu regeneraciji tkiva.",
        "Pijte dovoljno tekucine — dehidracija pogorsava umor i mucninu.",
        "Svaki dan u koji ste nesto pojeli je dobar dan — bez krivnje.",
      ],
    },
    recovery: {
      title: "Prehrana u oporavku",
      tips: [
        "Polako vraćajte raznolikost — bez pritiska da odmah jedete savrseno.",
        "Dodajte namirnice bogate antioksidansima: bobicasto voce, tamnozeleno lisnato povrce.",
        "Zdrave masti (maslinovo ulje, avokado, orasasti plodovi) pomazu oporavku.",
        "Pratite apetit — on se postupno vraca i to je znak napretka.",
        "Lagano kretanje uz jelo moze poboljsati probavu i raspolozenje.",
        "Razgovarajte s lijecnikom ili nutricionistom o specificnim potrebama vaseg tijela.",
      ],
    },
  };

  // sva pitanja za kviz, svaki odgovor ima score (0 = dobro, 1 = umjereno, 2 = lose)
  // i tip koji je konkretan savjet samo ako je odgovor los, inace je null
  var quizQuestions = [
    {
      key: "meso",
      q: "Koliko cesto jedete crveno meso (govedina, svinjetina)?",
      options: [
        { label: "Rijetko ili nikad",         score: 0, tip: null },
        {
          label: "1 do 2 puta tjedno",
          score: 1,
          tip: "Konzumacija crvenog mesa 1 do 2 puta tjedno je umjerena. Pokusajte jedan od tih obroka zamijeniti ribom, mahunarkama ili peradi — posebno masna riba (losos, skusa) donosi korisne omega-3 masne kiseline.",
        },
        {
          label: "3 ili vise puta tjedno",
          score: 2,
          tip: "Istrazivanja pokazuju da visoka konzumacija crvenog mesa povecava rizik od odredjenih vrsta raka. Pokusajte postupno smanjiti — npr. jednom tjedno zamijenite govedinu lecom ili ribom.",
        },
      ],
    },
    {
      key: "pusenje",
      q: "Pusite li cigarete?",
      options: [
        { label: "Ne",              score: 0, tip: null },
        {
          label: "Ponekad (socijalno)",
          score: 1,
          tip: "I povremeno pusenje ima mjerljiv ucinak na rizik od raka. Ne postoji sigurna kolicina cigareta — svaku cigaretu manje je korak u dobrom smjeru. Razgovarajte s lijecnikom o programima prestanka pusenja.",
        },
        {
          label: "Da, redovito",
          score: 2,
          tip: "Pusenje je jedan od vodecih faktora rizika za rak dojke i mnoge druge bolesti. Prestanak pusenja — cak i godinama nakon — znacajno smanjuje rizik. Pitajte svog lijecnika o dostupnoj podrski i programima odvikavanja.",
        },
      ],
    },
    {
      key: "kretanje",
      q: "Kako biste opisali svoju razinu tjelesne aktivnosti?",
      options: [
        { label: "Setam ili vjezbam svaki dan", score: 0, tip: null },
        {
          label: "Krecem se povremeno",
          score: 1,
          tip: "Redovita tjelesna aktivnost pomaze u regulaciji hormona i odrzavanju zdrave tjelesne mase — oboje su faktori koji utjecu na rizik od raka dojke. Pokusajte uvesti 20 do 30 minuta setnje barem 4 do 5 dana tjedno.",
        },
        {
          label: "Uglavnom sjedim",
          score: 2,
          tip: "Sjedalacki nacin zivota povezan je s povecenim rizikom od nekoliko vrsta raka. Nije potrebno intenzivno vjezband — i redovita setnja, voznja biciklom ili lagana gimnastika mogu napraviti veliku razliku. Krenite s 10 minuta dnevno.",
        },
      ],
    },
    {
      key: "povrce",
      q: "Koliko cesto jedete povrce i voce?",
      options: [
        { label: "Svaki dan, raznoliko", score: 0, tip: null },
        {
          label: "Nekoliko puta tjedno",
          score: 1,
          tip: "Povrce i voce donose antioksidanse, vlakna i fitokemikalije koji podrzavaju imunitet. Pokusajte dodati jednu porciju vise dnevno — npr. saka bobicaistog voca uz dorucak ili saka salate uz rucak.",
        },
        {
          label: "Rijetko",
          score: 2,
          tip: "Nedovoljan unos povrca i voca znaci manje zastinih tvari za vas organizam. Pocnite polako: jedan komad voca ili zlica povrca uz svaki obrok vec je napredak. Zamrznuto povrce je jednako hranjivo kao svjeze.",
        },
      ],
    },
    {
      key: "masa",
      q: "Kako biste opisali svoju tjelesnu masu?",
      options: [
        { label: "U zdravom rasponu",              score: 0, tip: null },
        {
          label: "Neznatno iznad preporucenog",
          score: 1,
          tip: "Visak masnog tkiva, posebno oko trbuha, moze utjecati na razinu estrogena i povecati rizik od raka dojke. Mali koraci — manje preradjene hrane, malo vise kretanja — mogu pomoci bez strogih dijeta.",
        },
        {
          label: "Znatno iznad preporucenog",
          score: 2,
          tip: "Pretilost je jedan od poznatih faktora rizika za rak dojke, posebno nakon menopauze. Razgovarajte s lijecnikom ili nutricionistom o sigurnom i realnom pristupu — strog rezim nije nuzan niti koristan, ali postupne promjene jesu.",
        },
      ],
    },
    {
      key: "alkohol",
      q: "Konzumirate li alkohol?",
      options: [
        { label: "Ne ili izuzetno rijetko", score: 0, tip: null },
        {
          label: "Povremeno (tjedno)",
          score: 1,
          tip: "I umjerena konzumacija alkohola blago povecava rizik od raka dojke jer alkohol utjece na razinu estrogena. Ne postoji sigurna kolicina. Pokusajte smanjiti na posebne prilike i zamijenite alkohol bezalkoholnim alternativama.",
        },
        {
          label: "Redovito (svakodnevno)",
          score: 2,
          tip: "Redovita konzumacija alkohola jedan je od faktora koji povecava rizik od raka dojke. Sto ranije smanjite unos, to bolje za vase zdravlje. Razgovarajte s lijecnikom ako vam je tesko smanjiti bez podrske.",
        },
      ],
    },
  ];

  // kljuc pod kojim se sprema stanje trackera u localStorage
  // ako promijenim kljuc, staro stanje se gubi i tracker krece ispocetka
  var TRACKER_STORAGE_KEY = "habitTrackerNada1";

  // tri navike koje pratim u trackeru
  // label je naziv koji se prikaze, lowTip je savjet koji se prikaze
  // ako korisnik ima manje od 4 od 7 oznacenih dana za tu naviku
  var habits = [
    {
      label: "Dovoljno vode (8+ casa)",
      key: "voda",
      lowTip: "Dehidracija pojacava umor i mucninu. Pokusajte sljedeci tjedan imati bocu vode uz sebe cijeli dan — mali gutljaji cesce su bolji od rijetkih velikih kolicina.",
    },
    {
      label: "Povrce ili voce",
      key: "povrce",
      lowTip: "Povrce i voce donose vlakna i antioksidanse koji podrzavaju oporavak. I jedna saka zamrznutog povrca uz obrok se racuna — nije potrebno biti savtersen svaki dan.",
    },
    {
      label: "Lagano kretanje i setnja",
      key: "setnja",
      lowTip: "I kratka setnja od 10 minuta poboljsava raspolozenje i cirkulaciju. Ako ste umorni, i hodanje po stanu ili lagana istezanja racunaju se kao aktivnost.",
    },
  ];

  // nazivi dana koji se prikazuju u zaglavlju tablice trackera
  var days = ["Pon", "Ut", "Sr", "Cet", "Pet", "Sub", "Ned"];

  // ovo govori browseru da naglas procita tekst na hrvatskom, malo sporije nego inace
  function speakRecommendation(text) {
    var utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "hr-HR";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }

  // makne sve HTML tagove iz stringa, npr. iz opisa recepta koji dolazi s API-ja
  function stripHtml(html) {
    if (!html) return "";
    return String(html).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  }

  // skrati tekst na zadanu duljinu i dodaj tri tockice ako je predugacak
  function excerpt(text, maxLen) {
    if (!text) return "";
    if (text.length <= maxLen) return text;
    return text.slice(0, maxLen).trim() + "...";
  }

  // vraca direktan link na recept, ako API nije vratio link onda ga sam slorim od slug naslova i id-a
  function recipeExternalUrl(recipe) {
    var direct = recipe.sourceUrl || recipe.spoonacularSourceUrl || recipe.url || "";
    if (direct) return direct;
    var slug = String(recipe.title || "recipe")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    return "https://spoonacular.com/recipes/" + slug + "-" + recipe.id;
  }

  // ocisti sve child elemente iz nekog HTML elementa
  function clearEl(el) {
    while (el.firstChild) el.removeChild(el.firstChild);
  }

  // napuni listu s nizom stringova, svaki string postane jedan li element
  function fillList(el, items) {
    clearEl(el);
    items.forEach(function (text) {
      var li = document.createElement("li");
      li.textContent = text;
      el.appendChild(li);
    });
  }

  // postavi aria-pressed na true samo za aktivni gumb, ostali dobiju false
  // ovo je potrebno da ekranski citaci znaju koji gumb je odabran
  function setPressed(buttons, activeBtn) {
    buttons.forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn === activeBtn ? "true" : "false");
    });
  }

  // prikazi poruku greske unutar zadanog elementa
  function showSoftError(el, message) {
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
  }

  // ovo crta kartice recepata unutar zadanog containera
  // ako nema recepata prikaze poruku, inace napravi article element za svaki recept
  function renderRecipeCards(container, recipes) {
    if (!container) return;
    clearEl(container);

    if (!recipes || recipes.length === 0) {
      var empty = document.createElement("p");
      empty.className = "recipe-desc recipe-desc--empty";
      empty.textContent = "Trenutno nema dostupnih recepata — pokusajte drugi odabir ili provjerite vezu.";
      container.appendChild(empty);
      return;
    }

    recipes.forEach(function (recipe) {
      // svaki recept je article element s omotacom za sliku i tijelom s tekstom
      var article = document.createElement("article");
      article.className = "recipe-card";

      var imgWrap = document.createElement("div");
      imgWrap.className = "recipe-image";

      var img = document.createElement("img");
      img.src    = recipe.image || "";
      img.alt    = recipe.title ? "Fotografija jela: " + recipe.title : "Fotografija jela";
      img.loading = "lazy";
      img.width  = 312;
      img.height = 231;
      imgWrap.appendChild(img);

      var body = document.createElement("div");
      body.className = "recipe-body";

      var title = document.createElement("h3");
      title.className   = "recipe-title";
      title.textContent = recipe.title || "Recept";

      var desc = document.createElement("p");
      desc.className = "recipe-desc";
      // maknem HTML tagove iz opisa i skratim ga na DESC_MAX znakova
      var plain      = stripHtml(recipe.summary || "");
      desc.textContent = excerpt(plain, DESC_MAX) || "Blag, jednostavan recept.";

      var meta = document.createElement("p");
      meta.className   = "recipe-meta";
      meta.textContent = recipe.readyInMinutes
        ? "Okvirno " + recipe.readyInMinutes + " min"
        : "Spoonacular";

      var link = document.createElement("a");
      link.className = "btn btn-soft";
      link.href      = recipeExternalUrl(recipe);
      link.target    = "_blank";
      link.rel       = "noopener noreferrer";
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

  // cache za recepte da ne saljem isti API poziv dva puta
  var recipeFetchCache = {};

  // saljem zahtjev na Spoonacular API s query i tags parametrima
  // number je koliko recepata hocu dobiti
  async function fetchRecipes(query, tags, number) {
    var params = new URLSearchParams({
      apiKey: SPOONACULAR_API_KEY,
      number: String(number || 3),
      addRecipeInformation: "true",
      fillIngredients: "false",
    });
    if (query) params.set("query", query);
    if (tags)  params.set("tags", tags);

    var url      = SPOONACULAR_BASE + "?" + params.toString();
    var response = await fetch(url);
    if (!response.ok) throw new Error("HTTP " + response.status);
    var data = await response.json();
    return data.results || [];
  }

  // dohvacam recepte za odabrani osjecaj, provjerim cache prije nego sto saljem novi zahtjev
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

  // ovo inicijalizira kartice faza — kad kliknes na karticu otvori se panel sa savjetima
  // takodjerce markira aktivnu karticu vizualno i skrola do panela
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

        // makni aktivnu klasu sa svih kartica pa je dodaj samo na kliknutu
        cards.forEach(function (c) { c.classList.remove("phase-card--active"); });
        card.classList.add("phase-card--active");

        titleEl.textContent = block.title;
        fillList(listEl, block.tips);
        expand.hidden = false;
        expand.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }

      // podrzavam i tipkovnicu — Enter i razmak aktiviraju karticu isto kao klik
      card.addEventListener("click", activate);
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(); }
      });
    });
  }

  // ovo je cijeli kviz — prikazuje pitanja jedno po jedno
  // na kraju skupi sve lose odgovore i prikaze konkretan savjet za svaki od njih
  function initQuiz() {
    var root = document.getElementById("quiz-root");
    if (!root) return;

    var idx     = 0;      // koji smo indeks pitanja trenutno na
    var answers = [];     // ovdje skupljam sve odgovore korisnika

    function renderQuestion() {
      clearEl(root);

      // ako smo prosli sva pitanja, pokazemo rezultat
      if (idx >= quizQuestions.length) {
        var total = answers.reduce(function (s, a) { return s + a.score; }, 0);

        // opca poruka ovisi o ukupnom zbroju bodova
        var generalMsg, bgColour;
        if (total === 0) {
          generalMsg = "Odlicno — sve navike su u dobrom smjeru. Nastavite tako i redovito razgovarajte s lijecnikom.";
          bgColour   = "#eef6ef";
        } else if (total <= 4) {
          generalMsg = "Postoji nekoliko navika koje mozete blago prilagoditi. Ispod su konkretni prijedlozi za svaku od njih.";
          bgColour   = "#fff8ee";
        } else {
          generalMsg = "Ima prostora za promjenu — ali ni jedna promjena ne mora biti dramaticna. Ispod su korak-po-korak prijedlozi.";
          bgColour   = "#fff4f4";
        }

        var wrapper = document.createElement("div");
        wrapper.className = "quiz-result";
        wrapper.style.cssText = "background:" + bgColour + ";border-radius:18px;padding:1.5rem;";

        var genP = document.createElement("p");
        genP.className   = "quiz-result-text";
        genP.textContent = generalMsg;
        wrapper.appendChild(genP);

        // filtriram samo one odgovore koji imaju score veci od nule i imaju tip
        // tj. samo lose odgovore za koje ima sto reci
        var badAnswers = answers.filter(function (a) { return a.score > 0 && a.tip; });

        if (badAnswers.length > 0) {
          var tipsHeading = document.createElement("h4");
          tipsHeading.textContent = "Prijedlozi za vase navike:";
          tipsHeading.style.cssText = "margin:1.25rem 0 0.75rem;font-size:1rem;color:var(--ink);";
          wrapper.appendChild(tipsHeading);

          // za svaki los odgovor napravim kutijicu s pitanjem, odgovorom i savjetom
          badAnswers.forEach(function (a) {
            var tipBox = document.createElement("div");
            tipBox.style.cssText =
              "background:rgba(255,255,255,0.7);border-radius:12px;padding:0.9rem 1rem;" +
              "margin-bottom:0.75rem;border-left:3px solid var(--peach-muted);";

            var qLabel = document.createElement("p");
            qLabel.style.cssText = "font-weight:600;font-size:0.9rem;margin:0 0 0.35rem;color:var(--ink-soft);";
            qLabel.textContent   = a.question;

            var yourAnswer = document.createElement("p");
            yourAnswer.style.cssText = "font-size:0.88rem;margin:0 0 0.5rem;color:#888;";
            yourAnswer.textContent   = "Vas odgovor: " + a.label;

            var tipText = document.createElement("p");
            tipText.style.cssText = "margin:0;line-height:1.6;font-size:0.95rem;";
            tipText.textContent   = a.tip;

            tipBox.appendChild(qLabel);
            tipBox.appendChild(yourAnswer);
            tipBox.appendChild(tipText);
            wrapper.appendChild(tipBox);
          });
        }

        // napomena da ovo nije medicinska procjena nego samo podsjetnik
        var disc = document.createElement("p");
        disc.style.cssText = "font-size:0.85rem;color:#999;margin-top:1rem;";
        disc.textContent   = "Ovo nije medicinska procjena — samo njezan podsjetnik. Razgovarajte s lijecnikom o svim pitanjima vezanim uz prehranu i zdravlje.";
        wrapper.appendChild(disc);

        // gumb za ponovni kviz resetira idx i answers pa krecemo ispocetka
        var again = document.createElement("button");
        again.className      = "btn btn-soft quiz-again";
        again.textContent    = "Ponovi kviz";
        again.style.marginTop = "1rem";
        again.addEventListener("click", function () {
          idx = 0; answers = []; renderQuestion();
        });
        wrapper.appendChild(again);

        root.appendChild(wrapper);
        return;
      }

      // prikaz trenutnog pitanja s progress indikatorom
      var q = quizQuestions[idx];

      var progress = document.createElement("p");
      progress.style.cssText = "font-size:0.88rem;color:var(--ink-soft);margin:0 0 0.5rem;";
      progress.textContent   = "Pitanje " + (idx + 1) + " od " + quizQuestions.length;
      root.appendChild(progress);

      var qTitle = document.createElement("h3");
      qTitle.className   = "quiz-q-title";
      qTitle.textContent = q.q;
      root.appendChild(qTitle);

      var optWrap = document.createElement("div");
      optWrap.className = "quiz-options";

      // za svaki odgovor napravim gumb, klik spremi odgovor i ide na sljedece pitanje
      q.options.forEach(function (opt) {
        var btn = document.createElement("button");
        btn.className   = "quiz-option-btn";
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

  // ovo inicijalizira tablicu trackera — 3 navike x 7 dana checkboxeva
  // stanje se ucitava iz localStorage i sprema pri svakoj promjeni
  function initTracker() {
    var root = document.getElementById("tracker-root");
    if (!root) return;

    // ucitaj stanje iz localStorage, ako nema nista vrati prazan objekt
    function loadState() {
      try {
        var raw = localStorage.getItem(TRACKER_STORAGE_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (e) { return {}; }
    }

    // spremi trenutno stanje u localStorage
    function saveState(state) {
      try { localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify(state)); }
      catch (e) { /* nema mjesta u localStorage, preskacemo */ }
    }

    // kljuc za svaki checkbox je kombinacija indeksa dana i indeksa navike
    function keyFor(dayIdx, habitIdx) {
      return "d" + dayIdx + "h" + habitIdx;
    }

    var state = loadState();
    var table = document.createElement("table");
    table.className = "tracker-table";

    // zaglavlje tablice s nazivima dana
    var thead   = document.createElement("thead");
    var headRow = document.createElement("tr");
    var emptyTh = document.createElement("th"); // prazna celija u gornjem lijevom kutu
    headRow.appendChild(emptyTh);
    days.forEach(function (day) {
      var th = document.createElement("th");
      th.textContent = day;
      th.style.cssText = "font-weight:500;font-size:0.88rem;color:var(--ink-soft);";
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    // tijelo tablice — jedan red za svaku naviku, jedan checkbox za svaki dan
    var tbody = document.createElement("tbody");
    habits.forEach(function (habit, h) {
      var tr = document.createElement("tr");

      var th = document.createElement("th");
      th.className   = "tracker-habit";
      th.scope       = "row";
      th.textContent = habit.label;
      tr.appendChild(th);

      days.forEach(function (_, d) {
        var td    = document.createElement("td");
        var label = document.createElement("label");
        label.className = "tracker-check-label";

        var cb = document.createElement("input");
        cb.type    = "checkbox";
        cb.checked = !!state[keyFor(d, h)]; // ucitaj prethodno stanje ako postoji
        cb.setAttribute("aria-label", habit.label + " — " + days[d]);

        // pri svakoj promjeni spremi novo stanje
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

  // ovo se aktivira kad korisnik klikne gumb za pregled tjedna
  // broji oznacene dane po navici i prikaze savjet samo za slabe navike
  function initTrackerFeedback() {
    var btn      = document.getElementById("tracker-feedback-btn");
    var root     = document.getElementById("tracker-root");
    var feedback = document.getElementById("tracker-feedback");
    if (!btn || !root || !feedback) return;

    btn.addEventListener("click", function () {
      var allChecked = root.querySelectorAll("input[type=checkbox]:checked").length;

      // prebrojem koliko je dana oznaceno za svaku naviku posebno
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

      // opca poruka na temelju ukupnog postotka oznacenih dana
      var ratio = allChecked / (habits.length * days.length);
      var generalText;
      if (ratio >= 0.75) {
        generalText = "Odlicno — veci dio tjedna je pokriven. Vase tijelo primjecuje svaki mali korak.";
      } else if (ratio >= 0.4) {
        generalText = "Lijep napredak. Pogledajte ispod prijedloge za navike koje su malo slabije.";
      } else {
        generalText = "Svaki oznaceni dan je korak naprijed. Ispod su mali prijedlozi za bolji tjedan.";
      }

      var genP = document.createElement("p");
      genP.style.cssText = "font-weight:500;margin:0 0 1rem;";
      genP.textContent   = generalText;
      feedback.appendChild(genP);

      // filtriram samo navike s manje od 4 od 7 dana — to su slabe navike
      var lowHabits = habits.filter(function (_, h) { return habitScores[h] < 4; });

      if (lowHabits.length > 0) {
        // za svaku slabu naviku napravim kutijicu s konkretnim savjetom
        lowHabits.forEach(function (habit) {
          var h     = habits.indexOf(habit);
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
        // ako su sve navike dobre prikazem samo pozitivnu poruku
        var allGoodP = document.createElement("p");
        allGoodP.style.cssText = "color:var(--ink-soft);font-size:0.95rem;margin:0;";
        allGoodP.textContent   = "Sve tri navike ste dobro ispunili ovaj tjedan. Nastavite u istom ritmu!";
        feedback.appendChild(allGoodP);
      }

      feedback.hidden = false;
    });
  }

  // ovo ucitava 6 zdravih recepata odmah kad se stranica otvori
  // nema veze s osjecajima — ovo su generalno zdravi recepti za sekciju Recepti
  function initHealthyRecipesSection() {
    var container = document.getElementById("recipe-cards");
    var hint      = document.getElementById("recipe-hint");
    if (!container) return;

    // sakrijem placeholder tekst i pokazem loading poruku dok cekamo API
    if (hint) hint.hidden = true;

    var loading = document.createElement("p");
    loading.textContent  = "Ucitavanje recepata...";
    loading.style.cssText = "color:var(--ink-soft);font-style:italic;";
    container.appendChild(loading);

    // trazim zdrave recepte s povrcem, ribom, piletinom i mahunarkama
    fetchRecipes("vegetables fish chicken legumes", "healthy", 6)
      .then(function (recipes) {
        clearEl(container);
        renderRecipeCards(container, recipes);
      })
      .catch(function () {
        clearEl(container);
        var err = document.createElement("p");
        err.className   = "recipe-desc recipe-desc--empty";
        err.textContent = "Recepti trenutno nisu dostupni. Provjerite internetsku vezu i pokusajte osvjeziti stranicu.";
        container.appendChild(err);
      });
  }

  // ovo je glavni listener za gumbe osjecaja
  // kad korisnik klikne gumb, prikaze mu se panel s preporukama i dohvate recepti s API-ja
  function initFeelings() {
    var buttons      = document.querySelectorAll(".feeling-btn");
    var panel        = document.getElementById("recommendation-panel");
    var supportEl    = document.getElementById("panel-support");
    var foodsOkEl    = document.getElementById("panel-foods-ok");
    var foodsAvoidEl = document.getElementById("panel-foods-avoid");
    var hydrationEl  = document.getElementById("panel-hydration");
    var panelRecipes = document.getElementById("panel-recipes");
    var panelErrorEl = document.getElementById("panel-error");
    var loadingEl    = document.getElementById("panel-loading");
    var speakBtn     = document.getElementById("speak-btn");

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var feelingKey = btn.getAttribute("data-feeling");
        var map        = recommendationsMap[feelingKey];
        if (!map || !panel) return;

        // oznaci ovaj gumb kao aktivan, ostale resetiraj
        setPressed(buttons, btn);

        panel.hidden = false;
        if (panelErrorEl) { panelErrorEl.hidden = true; panelErrorEl.textContent = ""; }

        // napuni panel s tekstualnim sadrzajem odmah bez cekanja API-ja
        supportEl.textContent   = map.support;
        hydrationEl.textContent = map.hydration;
        fillList(foodsOkEl,   map.suggestedIngredients);
        fillList(foodsAvoidEl, map.gentleAvoid);

        // prikazi loading dok se recepti ucitavaju
        if (loadingEl) loadingEl.hidden = false;
        if (panelRecipes) clearEl(panelRecipes);

        // dohvati recepte asinhrono i prikazi ih kad stignu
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

    // gumb Poslusaj cita support tekst i savjet za hidrataciju naglas
    if (speakBtn && supportEl) {
      speakBtn.addEventListener("click", function () {
        window.speechSynthesis.cancel(); // zaustavi ako vec nesto cita
        var text =
          (supportEl.textContent || "") +
          (hydrationEl && hydrationEl.textContent ? " " + hydrationEl.textContent : "");
        if (text.trim()) speakRecommendation(text);
      });
    }
  }

  // pozivam sve init funkcije kad se DOM ucita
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