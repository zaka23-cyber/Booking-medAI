# Kravtjek den 16. december 2026

Seks appopgaver har hver et issue og en PR. Brugeren har prøvet de første fem og godkendt deres merge. Codex gennemgik gem og hent på brugerens anmodning. Den sidste appopgave om kopiering og CSV er afprøvet af Codex og klar til brugerens gennemgang i PR 16.

Grundlag: [eksamensopgaven, version 2](https://vogelsang.github.io/AI-Agenter-E2026-public/projects/factory-project.html). Kontrollen gælder Booking-medAI; gamle skakopgaver tælles ikke med.

| Krav eller del | Faktisk status |
| --- | --- |
| Ét offentligt repo med fabrik og appmappe | Repoet er offentligt. Fabrikken og de fem første appdele ligger på main efter merge af PR 9, PR 12, PR 13, PR 14 og PR 15. Workflowforklaringer i PR 8 og filbegrænsningen i PR 11 afventer fortsat brugerens gennemgang. De opdaterede workflows og filbegrænsningen kører lokalt. |
| n8n på tidsplan, GitHub-labels, AI-præcisering | De fire A–D-workflows er publiceret. Der er rigtige AI-kommentarer på de nye issues. Seneste kørsel af hver publiceret version havde status success. |
| Fast skabelon, prompt og arkitekturdiagram | Filerne findes. Brugeren skal selv gennemgå dem og kunne forklare valgene. |
| Basic B: HTTP-runner, ét job, egen forfatter, branch issue-N og PR | n8n har startet seks appjobs og afleveret PR 9, PR 12, PR 13, PR 14, PR 15 og PR 16. Brugeren har afprøvet de første fem og godkendt deres merge. PR 16 afventer brugerens gennemgang og godkendelse. |
| Spørgsmål, ejersvar, genkø og fejl/30 minutter | Lokale kontroller dækker reglerne. To faktiske startforsøg på issue 3 stoppede med HTTP 503; n8n registrerede Stuck og kvitterede resultaterne. En brudt loginfilbinding i gatewayen blev genetableret ved genstart, og opgaven genkøet. Et rigtigt question-forløb med ejersvar er stadig ikke dokumenteret. |
| Advanced-grundlag: uafhængige tests og Flagged | De seks appjobs bestod 8, 14, 18, 23, 43 og 48 apptests samt hver 26 runnertests og workflowkontrollen. Runneren fandt ingen ændringer af eksisterende tests eller .github-filer i de seks jobs. Selve flagreglen er testet lokalt. |
| Advanced-grundlag: isoleret kodeagent | De seks færdige appjobs kørte isoleret. Docker-netværket er internt; agenten får en projektkopi og en afgrænset modelgateway. Testcontainerne har intet netværk. Dette er ikke en garanti mod alle tænkelige fejl. |
| Mindst fem virkelige opgaver med issues og PR'er | Kravet om antal er nået. Seks appopgaver har issue og PR. Brugeren har selv afprøvet de første fem og godkendt deres merge. Fejlede forsøg og opsætnings-PR'er tæller ikke som ekstra appopgaver. |
| Rapport på højst fem sider | En rapport med to billeder findes i Google Docs og Word, begge kontrolleret som fem sider. Den beskriver faktiske resultater og begrænsninger, men skal opdateres med de resterende kørsler før aflevering. Ingen målt pris pr. opgave er dokumenteret. |
| Mundtlig demonstration og WISEflow-aflevering | Mangler. Brugeren skal kunne vise en opgave gennem systemet og forklare sine egne kontrolpunkter. |

Neo4j, et MCP-værktøj og en ekstra AI-reviewer er mulige advanced-udvidelser i opgaven. De er ikke alle obligatoriske. De findes ikke i denne version, og vi skal ikke påstå andet.

De lokale kontroller bestod ved dette kravtjek: 26 Python-tests, 14 præciseringskontroller, 7 startkontroller, 10 PR-sporingstests, 12 resultat-/svarkontroller og kontrollen af workflowgeneratorerne. Kontroller med fixtures dokumenterer logik; de tæller ikke som rigtige agentopgaver.

## Hvad skal der ske nu?

1. Brugeren prøver kopiering og CSV og tager stilling til PR 16. PR 8 med workflowændringer og vejledninger samt PR 11 med filbegrænsningen afventer også brugerens gennemgang.
2. Saml de godkendte ændringer af workflows og filbegrænsning i hovedversionen efter brugerens gennemgang af PR 8 og PR 11.
3. Demonstrér og dokumentér også et spørgsmål med ejersvar. Den faktiske Stuck-fejl på opgave 3 er registreret; lokale fejlprøver holdes adskilt fra rigtige jobs.
4. Opdater rapporten ud fra de resterende forløb, gennemgå prompt og skabelon og øv demonstrationen.

Kravtjekket viser tilstedeværende dele og manglende evidens. Det er ikke en karaktergaranti eller en sikkerhedsrevision af hele maskinen.
