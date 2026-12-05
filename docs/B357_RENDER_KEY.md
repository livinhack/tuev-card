# b357 – Render-Key für `set hass`

## Problem

Home Assistant ruft `set hass` bei jeder Zustandsänderung im gesamten System auf, oft mehrmals pro Sekunde. `TuevCard` schrieb dabei jedes Mal `this.innerHTML` komplett neu. Gemessen im HA-Frontend (15 s): 268 DOM-Mutationen / 147 entfernte Knoten in `tuev-card`, andere Karten 1–3. Am Smartphone sprang das Dashboard beim Scrollen nach oben.

## Lösung

- `getRenderKey(hass)` bildet einen Schlüssel aus `[state, last_updated]` jeder Entität aus `getAllEntityIdsFromConfig(this.config)` und `hass.locale.language`. `last_updated` ändert sich auch bei reinen Attributänderungen.
- `set hass` vergleicht den Schlüssel; unverändert → nur `_hass` aktualisieren.
- `setConfig` setzt den Schlüssel zurück.
- Interne Neuzeichnungen (Overlay, Stempel, Überblendung, Fehler-Reset, Resize/Breite) laufen über `requestRender()`, das den Schlüssel bewusst zurücksetzt.

## Nicht geändert

- Render-Inhalt, Layout, Kennzeichen-Renderer, Editor.
