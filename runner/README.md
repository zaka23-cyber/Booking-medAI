# Lokal runner til Booking-medAI

Runneren starter Codex i en isoleret container og afleverer done, question eller stuck. Se docs/opsaetning.md og docs/arkitektur.md for den nye opsætning. Koden er genbrugt fra den tidligere prototype og tilpasset dette repo, en ny port og egne containernavne.

Start med python3 scripts/prepare_isolation.py og python3 scripts/start_runner.py. HTTP-adressen er 127.0.0.1:8767. Alle endpoints undtagen /health kræver den private lokale HTTP-nøgle. POST /jobs reserverer en Approved-opgave; POST /jobs/ID/start kræver Building. GET /results returnerer afsluttede jobs, og POST /jobs/ID/ack frigiver køen, når n8n har behandlet resultatet. POST /jobs/ID/pull-request opretter PR på n8ns anmodning.

Kun ejerens godkendte issues kan bygges, og én reservation eller et ubehandlet resultat optager køen. Jobs har en frist på 30 minutter. Spørgsmål og ufærdigt arbejde fortsætter på samme issue-N-branch efter ejerens svar. Private data ligger i hovedcheckouts .local/runner og er udelukket fra Git.

Runneren kræver kodeændring og kører faste tests i en ny container uden netværk. Ændringer af eksisterende tests eller .github bliver Flagged. Runneren kan pushe og oprette PR, men har ingen automatisk merge. Brugeren gennemgår resultatet før merge.

Lokale kontroller: python3 -m unittest discover -s runner -p 'test_*.py' og node scripts/verify_http_workflows.mjs. Fixtures tæller ikke som rigtige agentopgaver. Appens testkommando kræver faktiske tests; et tomt testresultat er ikke succes.

Filbegrænsningen er beskrevet i [filgraenser.md](../docs/filgraenser.md). Tilladelser ligger i config/task-permissions.json, indlæses af den betroede runner og kan ikke udvides af opgavetekst eller agentoutput. /health skal vise file_scope_enforced: true. En gammel tjeneste skal stoppes, mens den er ledig, før den nye version startes. Brug samme private tilstand og nøgle i hovedcheckouts .local/runner; nøglen skal ikke genskabes.

Kør python3 scripts/verify_file_scope.py for de faktiske Docker-prøver af skrivebeskyttelse, godkendt aflevering og afviste links. Det er kontrollerede prøver uden modelkald og tæller ikke som nye appopgaver.
