# Booking-medAI: en softwarefabrik med vagtplanlægger

Mit eksamensprojekt er en softwarefabrik, der kan tage en GitHub-opgave, præcisere den med AI og få Codex til at bygge et forslag til ændringer. Testcasen er en vagtplanlægger til en lille butik.

Alle seks appopgaver er kørt gennem fabrikken, afprøvet og merged efter brugerens godkendelser. Resultaterne ligger i [PR 9](https://github.com/zaka23-cyber/Booking-medAI/pull/9), [PR 12](https://github.com/zaka23-cyber/Booking-medAI/pull/12), [PR 13](https://github.com/zaka23-cyber/Booking-medAI/pull/13), [PR 14](https://github.com/zaka23-cyber/Booking-medAI/pull/14), [PR 15](https://github.com/zaka23-cyber/Booking-medAI/pull/15) og [PR 16](https://github.com/zaka23-cyber/Booking-medAI/pull/16). Start appen med [startvejledningen](app/README.md).

## Hvad appen kan

1. Vise medarbejdere og en uge fra mandag til søndag.
2. Oprette og ændre vagter og forhindre overlap for samme medarbejder.
3. Tage hensyn til utilgængelighed og en valgt ugentlig timegrænse.
4. Vise, hvor butikken mangler bemanding.
5. Gemme og hente planen lokalt med kontrol af data.
6. Kopiere en uge og eksportere planen som CSV.

Vagtplanen er en prototype til fiktive medarbejderdata. Den følger de planlægningsregler, der står i appens vejledning.

## Fabrikken

- GitHub samler opgaver, kommentarer, labels og PR'er i dette ene repo.
- n8n præciserer, starter og følger arbejdet på en tidsplan.
- En lokal Python-runner starter Codex i en isoleret Docker-container.
- Runneren tester selv resultatet, før der afleveres en PR.
- Brugeren prøver resultatet og godkender hver merge.
- En tilladelsesfil afgrænser, hvilke filer kodeagenten kan ændre. Se [filgrænser](docs/filgraenser.md).

[Forstå hele systemet](docs/forstaa-systemet.md) · [Kravtjek](docs/kravtjek.md) · [Workflows forklaret enkelt](docs/workflows-forklaret.md) · [Arkitektur](docs/arkitektur.md) · [Opsætning](docs/opsaetning.md) · [Specifikationsskabelon](templates/specifikation.md) · [Prompt](prompts/refinement.md) · [Kodegenbrug og logbog](docs/logbog.md)

## Lokale kontroller

```sh
python3 -m unittest discover -s runner -p 'test_*.py'
node scripts/verify_refinement.mjs
node scripts/verify_start.mjs
node scripts/verify_pr_status.mjs
node scripts/verify_http_workflows.mjs
```

Appens tests køres med `node --test app/vagtplan/*.test.mjs`. Se [første faktiske kørsel](docs/evidence/01-medarbejdere-uge.json) for runnerens testresultat og den efterfølgende browserprøve. Grønne tests erstatter ikke brugerens gennemgang.

## Eksamensgrundlag

[Opgavebeskrivelsen](https://vogelsang.github.io/AI-Agenter-E2026-public/projects/factory-project.html) tillader egen testcase. Der skal dokumenteres mindst fem rigtige opgaver, og den studerende skal kunne forklare fabrikkens valg og vise sin egen kontrol. Rapporten samler de seks faktiske kørsler, brugerens afprøvning og fabrikkens begrænsninger. Aflever rapporten og linket til repoet i WISEflow.
