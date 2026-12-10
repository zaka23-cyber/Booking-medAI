# Opsætning på den nuværende Mac

Docker og n8n er allerede installeret. De gamle skak-workflows og deres credentials bevares, mens det nye projekt klargøres.

## Adgang

n8n bruger den eksisterende credential FactoryGithub2026 til api.github.com. Den skal have Issues read/write og Metadata read på Booking-medAI. Den tidligere adgang var begrænset til skakrepoet, så adgangen til det nye repo skal kontrolleres med en rigtig, afgrænset skriveprøve. Tokenværdien må ikke sendes i chat eller Git.

Runnerens Header Auth er en særskilt credential: BookingVagtRunnerHTTP2026. Den indeholder kun en lokal HTTP-nøgle. Anthropic-forbindelsen genbruges til AI-præcisering.

## Klargøring

```sh
python3 scripts/prepare_isolation.py
python3 scripts/start_runner.py
```

Runnerens http://localhost:8767/health skal vise isolated og main. n8n i Docker bruger http://host.docker.internal:8767. Der er egne container- og netværksnavne, så det gamle projekt ikke overskrives.

Importér 01-ai-praecisering.json, 02-http-start.json, 03-pr-status.json og 04-runner-results.json til n8n efter gennemgang. De har egne BookingVagt2026-ID'er og importeres upubliceret. Importér ikke den manuelle 02-variant samtidig med HTTP-varianten.

Tidsplaner publiceres først efter adgangsprøve. Nye opgaver starter i Ideas og må ikke bygges, før brugeren har godkendt deres konkrete specifikation. Ved første PR skal brugeren selv læse ændringer og prøve appen, før merge godkendes.
