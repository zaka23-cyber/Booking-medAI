# Logbog

## 10. december 2026: ny testcase og nyt repo

Brugeren valgte vagtplanlægger til en lille butik og navnet Booking-medAI. Det offentlige repo tilhører zaka23-cyber. Den tomme remote blev kontrolleret før kopiering af filer.

Fabrikkoden er genbrugt fra [den tidligere prototype](https://github.com/zaka23-cyber/ai-agenter-factory-2026), commit 6ccbfb4fd321548af70c48904a52c71a825ab508. Genbrug er en del af opsætningen, ikke seks nye agentjobs. Skakappen, dens rapport og dens kørselsevidens er ikke kopieret med.

Repo, workflow-ID'er, HTTP-port, containerimage, modelgateway og Docker-netværk er tilpasset til det nye projekt. Nye workflows har egne ID'er og skal importeres upubliceret. Den eksisterende n8n-credential må ikke overskrives med en tom tokenværdi.

Der forberedes seks konkrete opgaver. Ingen er godkendt endnu, ingen ny kodeagent er startet, og ingen personlig PR-gennemgang er foregivet.

Lokale kontroller bestod efter tilpasningen: 26 Python-tests, 14 præciseringskontroller, 7 startkontroller, 10 PR-sporingstests og resultatworkflowets kontroller. Agentimage og en særskilt modelgateway blev bygget med egne netværksnavne og adresse 10.253.27.2. Dette er opsætningsprøver, ikke færdige appopgaver.

En afgrænset n8n-skriveprøve mod opsætningsissue 1 gav HTTP 403: Resource not accessible by personal access token. Den eksisterende GitHub-nøgle har endnu ikke skriveadgang til det nye repo. Ingen tokenværdi blev læst eller kopieret. De fire egentlige workflows holdes upublicerede, indtil forbindelsen virker.

Brugeren godkendte efterfølgende alle seks konkrete issuebeskrivelser med svaret: Ja, godkend de seks beskrevne opgaver. Godkendelsen er registreret på issue 2. Den godkender implementering inden for de beskrevne rammer, men erstatter ikke brugerens gennemgang af hvert færdigt PR-resultat.

De fire nye workflows er importeret upubliceret. Den nye runner svarer på port 8767 med isolated og main. En særskilt Header Auth-credential er importeret til den lokale runner uden at læse eller ændre GitHub-tokenets værdi.

En modelprøve i det nye image og netværk gav VAGTPLAN_READY uden værktøjsbrug eller diff. En midlertidig importfil kunne først ikke læses af n8n-brugeren i containeren. Ejerskabet på kun den fil blev rettet; Header Auth-importen og de fire workflowimporter lykkedes derefter. Den midlertidige credentialfil i containeren blev fjernet.

GitHub-nøglens nuværende rettigheder er læst i browseren: kun det gamle repo, Metadata read og Issues read/write. Tilføjelse af kun Booking-medAI er klargjort, men ingen adgang er ændret uden brugerens særskilte bekræftelse.

## 10. december: adgang bekræftet og første rigtige opgave startet

Brugeren gav derefter den særskilte tilladelse: Ja – tilføj kun Booking-medAI. I GitHubs eksisterende nøgle blev kun dette repo tilføjet, med samme Issues read/write og Metadata read samt uændret udløb. GitHub viste, at opdateringen var gemt. Ingen tokenværdi blev læst eller regenereret.

Den nye n8n-skriveprøve gav HTTP 201 og en kommentar på opsætningsissue 1. Factory 01 præciserede derefter issue 2 med et rigtigt modelkald og satte Ready for approval. Den allerede godkendte konkrete opgave blev frigivet som Approved. De fire tidsplaner blev publiceret, og runneren startede issue 2 automatisk kl. 17:39:42 UTC. Resultat og brugerens senere gennemgang dokumenteres, når de er udført.

Brugeren bad samtidig om workflows, der er lette at forklare. De fire visninger fik A–D-navne og forklarende felter. Skriveversionens tre konstante valg om forhåndsvisning blev fjernet; ejerfilter, gentagelsesbeskyttelse, JSON-kontrol og genlæsning før statusskrivning blev bevaret. Generatorens preview-version blev bevaret. Prøver af alle tre generatorvarianter og forbindelserne i de øvrige workflows bestod sammen med de eksisterende adfærdskontroller. Dette er manuel opsætning under issue 1, ikke en ekstra appopgave.

## Første appresultat til gennemgang

Issue 2 sluttede med done og blev automatisk afleveret som PR 9 af resultatworkflowet. Den isolerede kontrol fandt kildekodeændringer, ingen ændrede eksisterende tests eller .github-filer og beståede kontroller: 8 apptests, 26 runnertests og workflowkontrakten. En efterfølgende Chrome-prøve kontrollerede medarbejderhandlinger, fejl ved dublet, ugevalg, tastaturaktivering og 375 px uden vandret scroll. Det er Codex' kontrol, ikke brugerens personlige gennemgang. Brugeren har udtrykkeligt oplyst, at appen endnu ikke er prøvet. PR 9 merges ikke, og næste kodeopgave frigives ikke før brugerens gennemgang.

De fire A–D-workflows blev derefter importeret og publiceret i den eksisterende n8n. Der var ingen aktive kørsler før den korte genstart. Alle fire visninger blev kontrolleret i den allerede indloggede n8n-session. En overlapning ved AI-noden blev fundet i visningen, rettet i generatoren og genimporteret; den sidste visning har plads mellem AI og validering. Der er skrevet en kort guide i docs/workflows-forklaret.md. PR 8 samler ændringen og afventer brugerens gennemgang.

## Personlig afprøvning og merge, 16. december 2026

Brugeren prøvede selv oprettelse af Ali, afvisning af dubletten ali, omdøbning til Mia, uge frem/tilbage og fjernelse. Alle fem resultater blev bekræftet i chatten. Brugeren bekræftede derefter at have gennemgået ændringerne og godkendte merge af PR 9. Den blev merged i 22d48b3d3d2fda5eab181a74c0f4c1d5ebf9be8b. Først derefter blev den allerede godkendte opgave 3 frigivet.

To startforsøg nåede n8n og runneren, men stoppede med HTTP 503 fra modelforbindelsen uden kodeændringer. Resultatworkflowet registrerede Stuck og kvitterede begge. Gatewayens eksisterende loginfil kunne ikke åbnes i containeren; genstart af kun projektets gateway genetablerede filbindingen. Den normale loginindlæsning blev kontrolleret uden at vise credentials. Opgave 3 genkøres efter rettelsen. Fejlede forsøg er ikke færdige appopgaver.

## Andet appresultat, 16. december 2026

Efter gatewayens genstart byggede job b6e086e2-92c7-4ac3-8c3d-550be2263bb0 opgave 3 på cirka to minutter. Resultatworkflowet åbnede PR 12. Runnerens uafhængige kontrol bestod 14 apptests, 26 runnertests og workflowkontrakten. Alle syv ændrede filer ligger i app/vagtplan, og ingen eksisterende testfiler blev ændret. Codex gennemgik diffen og prøvede appen med Ali og Mia: samtidige vagter for forskellige personer, overlap, tilstødende vagter, rettelse, ugevalg og sletning gav de forventede resultater. Brugerens egen prøve og gennemgang af PR 12 mangler. Opgave 4 er ikke frigivet. Se docs/evidence/02-vagter-overlap.json.

## Brugerens seks prøver af opgave 3, 16. december 2026

Brugeren bekræftede i chatten: en overlappende vagt til Ali blev afvist; en tilstødende vagt 12:00–16:00 blev oprettet; første vagt kunne rettes til 08:15–12:00 uden fejl; Ali kunne ikke fjernes med vagter; efter sletning af Alis to vagter kunne Ali fjernes, mens Mia og hendes vagt blev bevaret; uge frem skjulte Mias vagt, og uge tilbage viste den igen med Mia på listen. Det er brugerens egne afprøvninger. Diffgennemgang og konkret mergegodkendelse af PR 12 afventer stadig.

## Merge af PR 12 og frigivelse af opgave 4, 16. december 2026

Efter de seks personlige appprøver har brugeren gennemgået PR 12 og udtrykkeligt godkendt merge med beskeden: ja bro jeg har gennemgået PR 12 og godkender merge, lad os gå videre til næste opgave med tilgængelighed og timer. PR 12 blev merged i e56d3eb9a042564e5a90317d49fa1432da375cf7. Den allerede godkendte specifikation i issue 4 blev derefter frigivet som Approved. n8n startede job b372d378-6f27-4e3d-b3b0-052f2a64a632 den 16. december kl. 16:31:42 UTC.

## Tredje appresultat, 16. december 2026

Job b372d378-6f27-4e3d-b3b0-052f2a64a632 byggede opgave 4 oven på merge af PR 12. Det tog cirka 2 minutter og 35 sekunder. n8n afleverede resultatet i PR 13. Runnerens uafhængige kontrol bestod 18 apptests, 26 runnertests og workflowkontrakten. De syv ændrede filer ligger i app/vagtplan. Ingen eksisterende tests eller .github-filer blev ændret. Codex gennemgik diffen og prøvede grænser, kvarterer, timer pr. uge, utilgængelighed i begge konfliktretninger, fjernelse og rettelse i browseren. Resultaterne ligger i docs/evidence/03-tilgaengelighed-timer.json. Brugerens egen afprøvning og gennemgang af PR 13 afventer; opgave 5 er ikke frigivet.

## Brugerens otte prøver af opgave 4, 16. december 2026

Brugeren har med vejledning afprøvet og bekræftet: afvisning af grænsen 3 ved fire planlagte timer; accept af grænsen 4; afvisning af en ekstra vagt over grænsen; oprettelse af utilgængelighed uden ændring af arbejdstimer; afvisning af en vagt i utilgængelighed; afvisning af utilgængelighed oven i en vagt; fjernelse af utilgængelighed og efterfølgende accept af vagten med 4,25 planlagte timer; samt 0 timer i næste uge og bevarede vagter og 4,25 timer ved tilbagegang. Ved den første prøve med en ekstra vagt viste brugerens billede en anden fejl i utilgængelighedsformularen. Codex fandt og udfyldte den korrekte formular; først brugerens efterfølgende aktivering og bekræftelse er registreret som bestået timegrænseprøve. Undervejs blev forskellen på tilgængelighed og utilgængelighed forklaret. PR 13 er endnu ikke godkendt til merge.

## Merge af PR 13 og frigivelse af bemanding, 16. december 2026

Efter de otte personlige appprøver bekræftede brugeren sin egen gennemgang af PR 13 og godkendte konkret merge: ja bro jeg har gennemgået PR 13 og godkender merge, lad os gå videre til næste opgave med bemanding. PR 13 blev merged i e941b6e3be3f039ce98c2b2dd344419b21cb1fa0. Først derefter blev den tidligere godkendte specifikation i issue 5 frigivet som Approved. n8n startede job 49b0ab9c-2a76-4f5f-a5a8-e6e2cc6bd264 kl. 17:22:42 UTC. Bemanding vises som manglende medarbejdere pr. tidsrum; der er ikke godkendt automatisk vagtfordeling.

## Bemanding afleveret som PR 14, 16. december 2026

Job 49b0ab9c-2a76-4f5f-a5a8-e6e2cc6bd264 sluttede med done kl. 17:24:10 UTC efter cirka 1 minut og 28 sekunder. n8n åbnede PR 14 kl. 17:24:15 UTC. Den er bygget fra merge af PR 13. Runneren bestod 23 apptests, 26 runnertests og workflowkontrakten. De fire ændrede filer ligger i app/vagtplan; ingen eksisterende testfiler eller .github blev ændret. Agenten kunne ikke oprette en Git-branch i sin skrivebeskyttede projektkopi. Runneren oprettede og afleverede korrekt branch issue-5; forsøget gav ingen udvidet adgang.

Codex gennemgik de fire filer og prøvede en tom uge, mål 0, to samtidige medarbejdere, tilstødende vagter, ændring og sletning af en vagt samt ugevalg. Visningen blev opdateret med det forventede antal manglende medarbejdere og sammenhængende tidsrum. Browserprøverne er Codex' kontrol. Brugerens egne prøver og gennemgang af PR 14 mangler; issue 6 frigives ikke før konkret godkendelse og merge. Se docs/evidence/04-bemanding.json.

## Merge af PR 14 og frigivelse af gem/hent, 16. december 2026

Codex klargjorde Mias mandagsvagt 08:00–12:00. Brugeren oprettede den og bekræftede, at appen viste mangel på én medarbejder fra 12:00 til 20:00. Da brugeren satte målet til 0, stod der Ingen mangler. Brugeren gennemgik PR 14 og godkendte merge udtrykkeligt. PR 14 blev merged i bfa5ef9e764700c3525b7509ddd01abdd0e96526. Derefter blev den tidligere godkendte specifikation for gem og hent i issue 6 frigivet.

Job f44ea204-2811-479f-9059-e9cded7aa5c0 startede via n8n kl. 19:21:42 UTC fra hovedversionen efter PR 14.

## Gem og hent afleveret som PR 15, 16. december 2026

Job f44ea204-2811-479f-9059-e9cded7aa5c0 sluttede kl. 19:23:40 UTC efter cirka 1 minut og 58 sekunder. n8n åbnede PR 15 på branch issue-6. Runneren bestod 43 apptests, 26 runnertests og workflowkontrakten. De seks ændrede filer ligger i det godkendte område.

Codex afprøvede gemning og hentning i browseren. Efter genindlæsning kom den valgte uge, to fiktive medarbejdere, vagt, grænse, mål og utilgængelighed tilbage. Appen viste det forventede timetal og bemandingshuller. En vagt i det gendannede utilgængelige tidsrum blev afvist. Se docs/evidence/05-gem-og-hent.json. Det er fabrikkens femte gennemførte appjob med PR. Brugerens prøve og gennemgang afventer før merge.

## Merge af PR 15 og frigivelse af kopiering og CSV, 16. december 2026

Brugeren gemte planen og hentede den i prøveappen. Ugen 21.–27. december kom tilbage med Mia mandag 08:00–12:00 og 4 af 8 timer. På brugerens anmodning gennemgik Codex de seks ændrede filer. Brugeren godkendte derefter merge af PR 15 i chatten. PR 15 blev merged i 3a08d773a3da85da98ac2e3de88979d4fa96412b. Derefter blev den godkendte specifikation i issue 7 frigivet.

Job 72428b21-3f88-4a9b-8995-674bddc5b4a5 startede via n8n kl. 19:43:42 UTC fra hovedversionen efter PR 15.

## Kopiering og CSV afleveret som PR 16, 16. december 2026

Job 72428b21-3f88-4a9b-8995-674bddc5b4a5 sluttede kl. 19:45:23 UTC efter cirka 1 minut og 41 sekunder. n8n åbnede PR 16 kl. 19:46:16 UTC. Runneren bestod 48 apptests, 26 runnertests og workflowkontrollen. De seks ændrede filer ligger i app/vagtplan.

Codex afprøvede en ugekopi hen over nytår. En konflikt på søndagen afviste hele kopieringen. Efter fjernelse af konflikten kom begge vagter ind på de tilsvarende ugedage, og en eksisterende vagt blev bevaret. CSV-filen blev downloadet og læst med semikolon som skilletegn. De tre vagter, danske tegn, citater og decimalkomma kom med. Det fiktive navn med formelpræfiks blev gemt som tekst. Brugerens efterfølgende prøve er dokumenteret under afleveringsversionen og i docs/evidence/06-kopi-og-csv.json.

Den lokale samlede prøveversion 66c66d5 forener appen med workflowændringer og filbegrænsning. Her bestod 48 apptests, 37 runnertests i Docker og workflowkontrollerne. Prøven dokumenterer, at delene kan samles. Den tæller ikke som et nyt agentjob.

## Afleveringsversion, 16. december 2026

Brugeren kopierede den klargjorte vagt til ugen fra 28. december og åbnede CSV-filen i Numbers. Skærmbilledet viste Mia, 2026-12-28, 08:00, 12:00 og 4 timer fordelt på fem kolonner. Brugeren godkendte derefter konkret merge af PR 16, PR 8 og PR 11. Appens PR 16 blev merged i c93ce46d2daf747852d4671284b776790e30b8cb. Filgrænsen i PR 11 blev merged i 915053e340c39ccc3967ede59ded163799e2fe19. Denne dokumentation samles med de godkendte workflowændringer i PR 8.
