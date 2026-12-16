# Forstå hele systemet

Projektet har to ting: en softwarefabrik og den vagtplan, fabrikken bygger. AI bruges til udviklingsarbejdet. Vagtplanen har ikke en AI, der selv fordeler vagter.

## Hvad gør delene?

| Del | Dens arbejde |
| --- | --- |
| Dig | Beskriver behovet, godkender opgaven og gennemgår resultatet. |
| GitHub | Gemmer kode, opgaver, kommentarer og forslag til ændringer. |
| n8n | Holder øje med opgaverne og sender dem videre mellem trinene. |
| Claude Sonnet 4.6 | Hjælper med at gøre idéen til en tydelig opgave. |
| Python-runner | Starter og stopper kodeagenten, kontrollerer resultatet og afleverer koden. |
| Codex med gpt-6.2-sol | Læser projektet og den godkendte opgave og skriver kode og tests. |
| Docker | Afgrænser agentens arbejdsmiljø fra resten af computeren. |
| Appen | Viser brugerfladen med HTML og CSS; JavaScript styrer datoer, medarbejdere, vagter, timegrænser og bemandingsberegning. Node bruges til at køre appens tests. |

```mermaid
flowchart TD
  I[Du skriver en idé på GitHub] --> A[A: n8n får Claude til at præcisere]
  A --> G[Du læser og godkender opgaven]
  G --> B[B: n8n bestiller et job hos runneren]
  B --> R[Runner starter Codex i Docker]
  R --> T[Runner kontrollerer kode og kører tests]
  T --> C[C: n8n henter resultatet]
  C --> P[PR med kode og faktiske testresultater]
  P --> Q[Du læser ændringerne og prøver appen]
  Q --> M[Du godkender eller afviser merge]
  M --> D[D: n8n følger PR og opdaterer status]
```

Diagrammet viser forløbet ved et godkendt resultat. En fejl eller et spørgsmål giver en anden vej som beskrevet nedenfor.

## Følg én konkret opgave

Idéen er: Jeg vil kunne oprette medarbejdere og se en uge.

**A gør idéen klar.** Opgaven har label Ideas. Hvert andet minut læser n8n GitHub. Det vælger ejerens opgave og sætter Refining. Claude får idéen, projektets rammer og en fast skabelon: formål, ændring, afgrænsning, afhængigheder, acceptkriterier, spørgsmål og testforslag. Modellen svarer med JSON, som er tekst med faste felter. En almindelig Code-node kontrollerer formatet. n8n skriver forslaget som kommentar og sætter Ready for approval. Du læser forslaget, afklarer spørgsmål og godkender en konkret specifikation. AI'en må ikke godkende.

**B starter kodearbejdet.** Hvert minut leder n8n efter en Approved-opgave. Runneren reserverer plads, så to jobs ikke starter samtidig. Godkendelsen kontrolleres igen, opgaven får Building, og runneren starter arbejdet på branch issue-2. En branch er et separat spor til ændringer, så main ikke ændres under arbejdet.

HTTP er forbindelsen mellem n8n og runneren. n8n sender i praksis beskeden start opgave 2. Runneren svarer hurtigt og arbejder videre i baggrunden. Derfor skal ét HTTP-kald ikke stå åbent, mens agenten arbejder i flere minutter.

**Runneren kontrollerer resultatet.** Codex arbejder i en projektkopi i Docker og afleverer et struktureret svar. Hvis agenten melder done, undersøger runneren selv, om der er en kodeændring, og kører de faste tests i nye containere uden netværk. Agentens egen påstand om succes er ikke nok. Hvis eksisterende tests eller .github er ændret, tilføjes en Flagged-advarsel til resultatet.

**C henter svaret.** Hvert minut spørger n8n runneren efter færdige jobs. Ved et accepteret done-resultat har runneren pushet branchen, og n8n beder nu runneren oprette PR'en. En pull request, PR, er et forslag om at føre branchens ændringer ind i main. Opgaven ender i Your QA. n8n kvitterer for resultatet, så runnerens kø bliver fri.

**D følger din beslutning.** Du læser ændringerne og prøver appen. Du kan bede om rettelser, afvise eller godkende merge. Merge betyder, at ændringen bliver en del af main. Hvert andet minut læser D GitHub og sætter Done ved en merged PR eller et lukket issue. Done kan derfor også betyde, at en opgave er lukket uden at blive bygget; det skal evalueres ærligt.

Issue 2 nåede faktisk PR 9 med 8 beståede apptests. Den 16. december 2026 bekræftede brugeren fem egne appprøver, sin diffgennemgang og godkendte merge. PR 12 og PR 13 er også personligt afprøvet og merged med konkrete godkendelser. Den løbende status for de senere opgaver findes i [kravtjekket](kravtjek.md) og de afgrænsede [evidensfiler](evidence/).

## Når arbejdet stopper

- **question:** Agenten har en væsentlig uklarhed. C skriver spørgsmålet og sætter Waiting for you. Et nyt svar fra ejeren kan sende den allerede godkendte opgave tilbage til Approved. En ny eller udvidet specifikation skal stadig godkendes.
- **stuck:** Agenten fejler, resultatet afvises af kontrollen, eller jobfristen på 30 minutter nås. C sætter Stuck. Du vælger rettelse/genkørsel eller lukker opgaven.
- **Flagged:** En ekstra advarsel om ændrede eksisterende tests eller .github, ikke en godkendelse eller en almindelig slutstatus.

Disse veje er implementeret og kontrolleret lokalt. To rigtige startforsøg på issue 3 gav HTTP 503 og Stuck; efter genstart af modelgatewayen blev opgaven bygget. Et rigtigt question-forløb med ejerens svar er endnu ikke dokumenteret. Fixtures holdes adskilt fra rigtige jobs.

## Hvorfor er der mange noder?

HTTP-noder sender beskeder eller læser data. Code-noder er almindelig JavaScript, som fx kontrollerer ejer, dataformat og gentagelser. IF-noder vælger en vej. Tidsplan-noder starter en kontrol. Kun modeltrinnet i A bruger Claude; de andre små kontrolnoder er ikke hver deres AI-agent. Codex kører uden for n8n i runnerens container.

Gentagelsesbeskyttelsen forhindrer, at samme input giver et nyt AI-kald ved hvert tjek. Ekstra læsninger lige før en skrivning skal beskytte et nyere statusvalg fra dig. Ét byggejob ad gangen gør køen lettere at styre og forstå.

## Hvilken adgang har delene?

n8n har en GitHub-credential til issues og kommentarer. Runneren bruger GitHub CLI-login til at hente og aflevere kode. Selve kodeagenten får hverken de credentials, din private hjemmemappe eller Docker-styringen. Agentens netværk er lukket og fører modelkald gennem en gateway, der kun tillader den faste modeltjeneste. Modellerne kører eksternt; hele løsningen er derfor ikke offline.

Det beskytter bestemte grænser. Det beviser ikke, at koden er fejlfri. Tests dækker udvalgte tilfælde, og du har stadig ansvar for at kontrollere resultatet.

## Filer du bør kende

- `prompts/refinement.md`: instruktionen til Claude.
- `templates/specifikation.md`: de faste felter og deres formål.
- `workflows/`: de fire n8n-grafer som JSON.
- `workflow-code/`: almindelig JavaScript til kontrollen i n8n.
- `runner/server.py` og `runner/isolation.py`: HTTP-runneren, jobstyring og containere.
- `config/factory.json`: repo, grænser og faste testkommandoer.
- `app/vagtplan/`: selve appen. Godkendte ændringer samles i main; nye forslag ligger på deres issue-N-branch indtil merge.

## Forklar det med egne ord

En mulig kort forklaring er: Jeg skriver en opgave på GitHub. n8n får AI til at gøre den tydelig. Jeg godkender, og en runner starter Codex i Docker. Runneren kører selv tests og afleverer en PR. Jeg gennemgår resultatet, før det kommer ind i main.

Prøv derefter at forklare hvorfor runneren svarer med det samme, hvorfor done ikke betyder merged, og hvorfor en grøn test ikke erstatter din gennemgang. Brug et rigtigt forløb som eksempel. Teksten her er en læsevejledning, ikke en påstand om, at du allerede har udført eller forstået alle trinene.
