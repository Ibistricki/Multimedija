# Multimedija
Web aplikacija za prehrambenu podršku žena tijekom liječenja raka dojke. Uključuje personalizirane savjete, recepte, kviz navika i tjedni tracker.


## O projektu

Stranica pruža prehrambenu podršku ženama tijekom liječenja raka dojke.
Fokus je isključivo na prehrani bez medicinskih savjeta, prilagođeno osjetljivoj korisničkoj skupini.

## Funkcionalnosti

- **Osjećaji** - odabir trenutnog stanja (mučnina, umor, osjetljiv želudac...)
  prikazuje personalizirane prehrambene prijedloge i recepte
- **Faze** - savjeti prilagođeni fazi liječenja (prevencija, liječenje, oporavak)
- **Audio** - gumb "Poslušaj" čita savjete naglas putem Web Speech API-ja
- **Recepti** - zdravi recepti dohvaćeni s Spoonacular API-ja
- **Kviz navika** - 6 pitanja s konkretnim savjetima za svaki loš odgovor
- **Tjedni tracker** - praćenje 3 navike kroz tjedan s feedbackom
- **Video** - YouTube embed s edukativnim sadržajem o prehrani

## Tehnologije

- HTML / CSS / JavaScript
- Spoonacular API (recepti)
- Web Speech API (text-to-speech, hr-HR)
- localStorage (tracker stanje)
