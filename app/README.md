# Vagtplanlægger

Kør fra projektets rod:

```sh
python3 -m http.server 8081 --bind 127.0.0.1 --directory app/vagtplan
```

Åbn [vagtplanen](http://127.0.0.1:8081/). Brug fiktive medarbejdernavne. Listen starter forfra, når du genindlæser siden.

Kør testene med `node --test app/vagtplan/*.test.mjs`.
