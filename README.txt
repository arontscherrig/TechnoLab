TECHNOLAB BY COCILLOS — BETA 0.16 PWA

1. ZIP entpacken. Alle Dateien aus diesem Ordner in ein neues GitHub-Repository hochladen (index.html direkt im Hauptverzeichnis, nicht im Unterordner).
2. Settings > Pages > Deploy from a branch > main > / (root) > Save. Bei GitHub Free muss das Repository öffentlich sein.
3. Die von GitHub angezeigte HTTPS-Adresse in Safari öffnen. Warten bis OFFLINE READY angezeigt wird.
4. Teilen > Zum Home-Bildschirm > Als Web-App öffnen (falls verfügbar) > Hinzufügen.
5. App online öffnen, auf OFFLINE READY warten, dann Flugmodus testen. iPadOS kann Cache bei Speicherknappheit entfernen. Projekte separat exportieren.

Updates: Alle Dateien einer neuen Version zusammen hochladen. Nach UPDATE READY alle TechnoLab-Fenster schliessen und neu starten.

Lokaler Test am PC: python -m http.server 8000 in diesem Ordner ausführen, dann http://localhost:8000 öffnen.
Keine Änderung der 502 Samples, Sequencer- und Live-Loop-Logik.
