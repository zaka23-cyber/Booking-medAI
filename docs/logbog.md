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
