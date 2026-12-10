# Arkitektur

```mermaid
flowchart LR
  U[Bruger: idé og godkendelse] --> G[GitHub: dette repo]
  G <--> N[n8n: fire polling-workflows]
  N <--> C[Claude: præcisering]
  N <-->|HTTP med særskilt nøgle| R[Python-runner]
  R --> A[Codex i agentcontainer]
  A <--> M[Afgrænset modelgateway]
  A -->|diff og JSON| R
  R --> T[Ny testcontainer uden netværk]
  T --> R
  R -->|push og PR| G
  G --> Q[Brugerens gennemgang før merge]
```

Workflow-ID'erne begynder med BookingVagt2026. Runneren bruger port 8767. Agentnetværket er booking-vagt-agents-internal, og modelgatewayen har adressen 10.253.27.2:8766 på det interne netværk. Appen og fabrikken ligger i samme repo.

Kun brugeren godkender nye specifikationer. Efter question kan ejerens svar genkøe en allerede godkendt opgave. Fejl og 30 minutters jobfrist giver Stuck. Et accepteret resultat afleveres i Your QA; fabrikken merger ikke.

Runneren har GitHub CLI-login. Agenten får en projektkopi uden tokens, Docker-socket eller privat hjemmemappe. Testcontaineren har intet netværk. Modelforbindelsen er den eneste tilladte udgående forbindelse fra agenten.
