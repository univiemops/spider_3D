# Forschungsbericht: 3D-Modellgenerierung aus Spinnenfotografien

## 1. Ausgangslage und Zielsetzung
Ziel dieses Arbeitspakets war die Erstellung dreidimensionaler Spinnenmodelle (`.glb`) auf Basis eines Datensatzes aus **313 zweidimensionalen Ausgangsbildern** (`Sp_001.jpg` bis `Sp_315.jpg`, wobei `Sp_002` und `Sp_312` im Ausgangsdatensatz nicht vergeben sind). Neben der Modellgenerierung umfasst die Dokumentation die systematische Bewertung der Bildqualität, den Umgang mit KI-gestützter Bildvorverarbeitung sowie die abschließende Qualitätskontrolle der erzeugten 3D-Modelle.

## 2. Vorauswahl und Kategorisierung der Ausgangsbilder
Vor der 3D-Generierung wurden sämtliche 313 Ausgangsbilder (`data/source_images/`) gesichtet und anhand ihrer Eignung für eine Einzelbild-zu-3D-Rekonstruktion in drei Kategorien eingeteilt (dokumentiert in `data/manifest.csv` unter `Acceptance Rating`):

| Kategorie (`Acceptance Rating`) | Anzahl | Anteil | Kriterien & Beschreibung |
| :--- | ---: | ---: | :--- |
| **Suitable** | 81 | 25,9 % | Spinne vollständig sichtbar, klare Anatomie und Beinstellung, guter Kontrast zum Hintergrund, günstige Perspektive. |
| **Conditionally Suitable** | 170 | 54,3 % | Eingeschränkte Bildschärfe, ungünstiger Aufnahmewinkel, teilweise verdeckte Gliedmaßen oder unruhiger Hintergrund; 3D-Generierung möglich, erfordert jedoch anschließende Prüfung auf Artefakte. |
| **Unsuitable** | 62 | 19,8 % | **Vorab aussortiert:** Keine Spinne erkennbar, Motiv extrem klein oder stark verschwommen, mehrere sich überlagernde Tiere/Objekte oder künstliche Illustrationen/ClipArt (z. B. `Sp_003.jpg`). |
| **Gesamt** | **313** | **100,0 %** | Alle Originalbilder des Ausgangsdatensatzes. |

## 3. 3D-Modellgenerierung, Bereinigung und Umgang mit der KI-Bildoptimierung
Für die 3D-Rekonstruktion wurde primär **Tripo 3D** eingesetzt. Aus den ursprünglichen 313 Bildern wurden zunächst 221 GLB-Modelle in Tripo (sowie 3 Vergleichsmodelle in Pixel3d) generiert. Für die Veröffentlichung und den finalen Datensatz wurden anschließend nur jene Modelle beibehalten, die:
1. ein `Acceptance Rating` von **Suitable** oder **Conditionally Suitable** sowie eine `3D Model Quality` von mindestens **Good** aufweisen (**193 Modelle**), und
2. die anschließende manuelle Endprüfung (Ausschluss von 79 weiteren Modellen aus dieser Auswahl sowie 1 bereits zuvor aussortierten Modell, insgesamt 80 manuell markierte IDs mit visuellen oder anatomischen Schwächen) bestanden haben.

Im finalen, bereinigten Datensatz sind somit **114 hochwertige 3D-Modelle** (`.glb` unter `data/models/tripo/`) inklusive der zugehörigen **114 Ausgangsfotos** (`data/source_images/`) enthalten:

| Finale Auswahl (`Acceptance Rating` + `Good`) | Anzahl | Anteil |
| :--- | ---: | ---: |
| **Suitable** | 70 | 61,4 % |
| **Conditionally Suitable** | 44 | 38,6 % |
| **Gesamt (finaler Datensatz)** | **114** | **100,0 %** |

Für sämtliche 114 finalen Modelle liegen zudem menschliche Bewertungen in `data/preprocessed_human_ratings.csv` vor.

- **Export-Einstellungen:** Alle Modelle in Tripo wurden einheitlich als **GLB-Dateien (`.glb`)** mit **2K-Texturauflösung** und **ohne PBR-Texturen** exportiert, um eine unverfälschte Darstellung zu gewährleisten.
- **KI-gestützte Bildoptimierung in Tripo:**  
  Bei Ausgangsbildern mit geringerer Auflösung oder schwieriger Perspektive wendet Tripo standardmäßig ein KI-gestütztes Bildoptimierungstool an, bevor das 3D-Mesh erzeugt wird. Während dies bei vielen Bildern der Kategorie *Conditionally Suitable* zu einer deutlich saubereren Geometrie führt, treten in manchen Fällen **KI-Halluzinationen** auf, die das Aussehen, die Musterung oder die Körperform der ursprünglichen Spinne merklich verändern.
- **Vorgehen bei Abweichungen:**
  1. **Optimierung beibehalten (`Optimized`):** Wenn das optimierte Modell der abgebildeten Spinne anatomisch und optisch entspricht.
  2. **Optimierung deaktiviert (`Optimization Off`) / Zweitversion (`_v2`):** Treten durch die Bildoptimierung deutliche Abweichungen oder Halluzinationen gegenüber dem Originalfoto auf, wird das Modell ohne Bildoptimierung neu generiert und mit dem Suffix `_v2` (z. B. `Sp_010_v2.glb`, `Sp_023_v2.glb`, `Sp_036_v2.glb`, `Sp_259_v2.glb`) gespeichert.
  3. **Aussortierung (`Sorted Out` / `Poor / Failed`):** Liefert weder die optimierte noch die unoptimierte Variante ein brauchbares, dem Ausgangsbild entsprechendes 3D-Modell (z. B. weil menschliche Hände, Blüten/Äpfel oder Spinnennetze mit dem Körper verschmolzen wurden), wird das Modell entsprechend markiert bzw. aussortiert.

## 4. Dokumentation und Qualitätskontrolle (`data/manifest.csv` & 3D Viewer)
Um den Verarbeitungsprozess jedes einzelnen Bildes und Modells nachvollziehbar festzuhalten, wurde das zentrale Manifest `data/manifest.csv` erstellt:

- **`File Name`:** Dateiname des Ausgangsbildes (`Sp_XXX.jpg`) bzw. einer zweiten Modellversion (`Sp_XXX_v2.jpg`).
- **`Acceptance Rating`:** Einstufung des Ausgangsbildes (`Suitable`, `Conditionally Suitable`, `Unsuitable`).
- **`Image Processing`:** Art der Bildvorverarbeitung (`Optimized`, `Optimization Off`, `Sorted Out`).
- **`3D Model Quality`:** Bewertung des erzeugten 3D-Modells (`Good`, `Acceptable`, `Poor / Failed`).
- **`Notes`:** Kurze Anmerkung zu Besonderheiten, Artefakten oder Ausschlussgründen (z. B. mitrekonstruierte Hände/Objekte oder Abweichungen von der Vorlage).

Zur effizienten Durchführung dieser Begutachtung und Präsentation wurde im Ordner `3DViewer/` eine lokale Web-Applikation entwickelt, die das Ausgangsfoto und das interaktive 3D-Modell direkt nebeneinander darstellt (`Default`), eine Explorer-Galerie (`Gallery` mit einstellbarer Kachelgröße und Foto-/3D-Vorschau) bietet, in der rechten Seitenleiste direkt unter den CSV-Metadaten Mittelwert ($M$) und Standardabweichung ($SD$) der menschlichen Bewertungen (`fear`, `disgust`, `approach_fear`, `approach_avoidance` aus `data/preprocessed_human_ratings.csv`, unter Berücksichtigung fehlender Werte pro Teilnehmer:in) anzeigt und das Sortieren nach dem Mittelwert jeder Variable sowie das Filtern und Bearbeiten der CSV-Metadaten ermöglicht.

## 5. Datei- und Ordnerstruktur
```text
spider_3D/
├── data/
│   ├── manifest.csv                    # Zentrale Dokumentationstabelle der 114 finalen Modelle
│   ├── preprocessed_human_ratings.csv  # Menschliche Bewertungen (fear, disgust, approach_fear, approach_avoidance)
│   ├── source_images/                  # Originalbilder der 114 finalen Spinnen (.jpg)
│   └── models/
│       └── tripo/                      # 114 bereinigte Tripo-3D-Modelle (2K, ohne PBR, .glb)
├── 3DViewer/                           # Lokales Prüf- und Visualisierungstool für Fotos, 3D-Modelle, Ratings & CSV
└── REPORT.md                           # Dieser Forschungsbericht
```

