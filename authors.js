// DelarNet authors: bio, fake chat messages. Keys match the "author" field in posts.js.
// Photos are taken from the sidebar <img>, posts are looked up automatically.
const authorsData = {
  "istorija.exe": {
    role: "maketuotojas / istorija",
    bio: "Daro šitą svetainę 3 val. nakties. Žino visas datas, bet nežino, kada miegoti. Imperijos, karvedžiai ir chronologijos – mano kenkėjai ir mano šeima.",
    messages: [
      { from: "kryžiuočiukas99", when: "2 d. ago", text: "ar Žalgirio mūšis tikrai 1410? patikrink dar kartą" },
      { from: "zemaitis.exe", when: "5 d. ago", text: "tavo chronologija išgelbėjo mano pažymį, ačiū" },
      { from: "bajoras.lt", when: "9 d. ago", text: "kada naujas postas apie Romą?" }
    ]
  },
  "diplomatija.io": {
    role: "rašytojas / geopolitika",
    bio: "Sutartis skaito dėl pramogos. Mėgstamiausia frazė: „tai priklauso nuo konteksto“. Vestfalijos taika – asmeninis hobis.",
    messages: [
      { from: "versalis_vibes", when: "1 d. ago", text: "Versalio sutartis vis dar mane skaudina" },
      { from: "nato_enjoyer", when: "4 d. ago", text: "gali paaiškinti Vestfalijos taiką paprastai?" },
      { from: "neutral.zone", when: "7 d. ago", text: "pirmas! (nesiimu jokios pusės)" }
    ]
  },
  "global.net": {
    role: "tyryba / pasaulis",
    bio: "Tyrinėja pasaulį per senus žemėlapius ir nutekėjusius dokumentus. Veikia 24/7 (ne). Šaltasis karas – mėgstamiausias sezonas.",
    messages: [
      { from: "iron.curtain", when: "3 d. ago", text: "dvipolis pasaulis atrodo kaip šachmatai su branduoline lenta" },
      { from: "potsdam_pete", when: "6 d. ago", text: "Verdeno postas buvo sunkus, bet geras" },
      { from: "mapnerd", when: "11 d. ago", text: "daugiau žemėlapių prašau 🗺" }
    ]
  },
  "ldk.history": {
    role: "rašytojas / LDK istorikas / patriotas",
    bio: "Mindaugas, Gediminas, Vytautas ir kavos puodelis. Nuorodos į šaltinius privalomos. Jei kas sako, kad LDK maža – paruoštas 40 puslapių atsakymas.",
    messages: [
      { from: "vytautas.rocks", when: "1 d. ago", text: "Vytautas Didysis – GOAT, ginčų nėra" },
      { from: "kunigaikstis_404", when: "5 d. ago", text: "puslapis su Žalgiriu nesikrauna :(" },
      { from: "radvila.fan", when: "8 d. ago", text: "man trūksta daugiau Radvilų" }
    ]
  },
  "partizanai.net": {
    role: "rašytojas / Lietuvos istorijos istorikas",
    bio: "Miško broliai, ryšininkai, bunkeriai. Rašo rimtai, juokauja tik profilyje. Laisvės kovų žodynas – gyvenimo darbas.",
    messages: [
      { from: "miskas.exe", when: "2 d. ago", text: "žodynas labai pravertė egzamino metu" },
      { from: "bunkeris_01", when: "6 d. ago", text: "gal galima daugiau apie ryšininkus?" },
      { from: "sausio13", when: "12 d. ago", text: "gerbiu. tęsk." }
    ]
  },
  "history.of.law": {
    role: "Istorijos ir teisės analitikas",
    bio: "Teisės istorija: nuo Atėnų iki Konstitucijos. Mėgsta straipsnius, ypač tuos su dalimis ir punktais. Cenzūros nemėgsta (aišku).",
    messages: [
      { from: "statutas.1588", when: "3 d. ago", text: "Trečiasis Statutas vis dar geriausias" },
      { from: "lex.nerd", when: "7 d. ago", text: "kur galima rasti tą cenzūros lentelę?" },
      { from: "teisme.tyla", when: "10 d. ago", text: "išmokau visą postą atmintinai, padėkit" }
    ]
  },
  "media.law": {
    role: "Medijų ir saviraiškos laisvės ekspertas",
    bio: "Saviraiškos laisvė, EŽTK 10 straipsnis, DSA ir EMFA. Jei šaltinis nenurodytas – teiginys neegzistuoja.",
    messages: [
      { from: "handyside", when: "1 d. ago", text: "10 straipsnis niekada nemiega" },
      { from: "lrt.watch", when: "4 d. ago", text: "EMFA postas buvo super aiškus" },
      { from: "dsa_dude", when: "9 d. ago", text: "ar DSA taikomas ir mažoms platformoms?" }
    ]
  }
};
