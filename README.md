# Visitenkarten-Reiseburo

Web-App für Android (Chrome). Alle Kontakte und Fotos liegen nur auf dem jeweiligen Handy.

## Veröffentlichen
Den gesamten Ordnerinhalt auf einen beliebigen Webspace mit **https** legen, z. B. in den Unterordner `/karten/`. Kein Server-Programm, keine Datenbank nötig. Auf dem Webspace liegen nur die App-Dateien, nie Kontakte.
Dann auf dem Handy in Chrome öffnen und unter „Mehr“ installieren.

## Nach Änderungen
In `sw.js` die Nummer von `APP` erhöhen, sonst behalten Handys die alte Version. Bei geänderten Modellen oder geändertem `vendor/` zusätzlich `OCR` in `sw.js` **und** `app.js`.
Die Texterkennung (`src/ocr-worker.js`) wird mit `npm install && npm run build` neu gebaut.

## Verwendete Open-Source-Teile
- PaddleOCR-Modelle PP-OCRv6 (Latein) über RapidOCR 3.10.1, eslav PP-OCRv5 (Kyrillisch) über PT-Perkasa-Pilar-Utama/ppu-paddle-ocr-models: Apache 2.0
- ONNX Runtime Web: MIT
- zxing-wasm (QR-Codes): MIT, enthält ZXing-C++ (Apache 2.0)
- Schrift Golos Text: SIL OFL 1.1
