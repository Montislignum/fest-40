# Jonas 40 – havefest 12. juni 2027

Privat projekt (Montislignum, ikke firma). Statisk side på GitHub Pages med et Google Sheet som backend:

| Fane | Indhold |
|---|---|
| Overblik | inviteret, kommer, kan ikke, mangler svar – formler |
| Gæster | navn, max, baby, svar, links og invitationstekster |
| Info | A1 adresse, A2 stedinfo, A3 Spotify Jam-link, A4 tekst om taler/indslag |
| Gaver | én gaveidé pr. linje (A2 og ned) |

## Filer
- `index.html`, `style.css`, `app.js` – selve siden
- `config.js` – tekster, program, svarfrist og API-adressen
- `og.png` – billedet, der vises, når linket deles på Messenger
- `apps-script/Code.gs` – backenden i arket

Åbnes siden uden API-adresse (eller med `?demo`), kører den i demotilstand med en falsk gæst.

## Opsætning (ca. 10 min)
1. Opret et nyt Google Sheet, fx "Jonas 40 – gæster".
2. **Udvidelser → Apps Script**, slet indholdet og indsæt `apps-script/Code.gs`. Gem.
3. Genindlæs arket → menuen **Fest → Opret faner**.
4. Skriv adressen i fanen **Info** (A1) og evt. ekstra info i A2.
5. Indsæt din gæsteliste i fanen **Gæster**: én række pr. invitation (et par = én række). **Navn** skrives, som det skal stå ("Mette og Lars"), og **Max** er antal personer.
6. **Implementer → Ny implementering → Webapp**. Udfør som: *mig*, adgang: *alle*. Sæt URL'en i `config.js` → `api`.
7. **Fest → Lav koder, links og invitationer**. Kolonnen **Invitation** indeholder nu en færdig Messenger-besked med det personlige link. Kopiér cellen og send den.
   Teksten rettes i `INVITATION` øverst i `Code.gs`. Kør menuen igen bagefter – koderne bevares.
8. Kolonnen **Baby** (fx "x") giver pasningsundtagelse i invitation og på siden. Kolonnen **Ledsager** (fx "x") giver én ekstra plads ud over Max og "Tag gerne en ledsager med." i invitationen.
9. **Gaveidéer** skrives i fanen **Gaver**, og **toastmasterens navn/kontakt** skrives i **Info!A4**. Begge vises med det samme.
10. **På festdagen:** start en Spotify Jam, slå "Lad andre ændre, hvad der afspilles" fra, og indsæt Jam-linket i **Info!A3**. Topknappen på alles side bliver til **Musik**. Slet linket bagefter.

## Opdatering af siden
Hæv `?v=` på style.css, config.js og app.js i `index.html` ved hver ændring. Ellers kan gæster få gammel JS sammen med ny HTML (Pages cacher i 10 min).

## Ændringer i Apps Script
**Den aktive implementering hedder "test"** – det er den, siden bruger (URL'en i `config.js` → `api`, slutter på `…OltFr/exec`). Opdatér altid den; lav aldrig en ny implementering.
Kopiér fra den lokale fil, ikke fra GitHub-linket (det kan vise en gammel version i 5 min).
**Implementer → Administrer implementeringer → rediger → Ny version**. Så beholder du samme URL.

## Udgivelse
Repo `Montislignum/fest-40` (offentligt, fordi GitHub Pages fra private repoer kræver betalt konto) → Settings → Pages → branch `main`, mappe `/`.
Siden ender på https://montislignum.github.io/fest-40/ – passer `SITE_URL` i `Code.gs` og `og:image` i `index.html`.

Der står ingen adresse, gæstenavne eller telefonnumre i repoet. Alt personligt ligger i arket.
