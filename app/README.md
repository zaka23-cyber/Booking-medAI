# Vagtplanlægger

Kør fra projektets rod:

```sh
python3 -m http.server 8081 --bind 127.0.0.1 --directory app/vagtplan
```

Åbn [vagtplanen](http://127.0.0.1:8081/). Brug fiktive medarbejdernavne. Vælg **Gem plan** for at gemme planen og den valgte uge i browseren. En ny gemning erstatter den tidligere. Vælg **Hent gemt plan** for at erstatte den åbne plan med den gemte, også efter genindlæsning.

Kør testene med `node --test app/vagtplan/*.test.mjs`.
