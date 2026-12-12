/** Eingefrorener Spielstand im Format der Version 1 (Beat als Index). Nicht ändern. */
export const SAVE_V1 = {
  "version": 1,
  "scene": "desktop",
  "settings": {
    "style": "admin",
    "fontSize": "normal",
    "effects": true
  },
  "name": "Nova-Fuchs",
  "rank": 0,
  "apps": [
    "messages",
    "phoneBrowser",
    "neon",
    "mail",
    "handbook",
    "browser",
    "chat"
  ],
  "newApps": [
    "messages",
    "phoneBrowser",
    "neon",
    "mail",
    "handbook",
    "browser",
    "chat"
  ],
  "commands": [],
  "handbook": [
    "kodex",
    "fake-kontakte"
  ],
  "newHandbook": [
    "kodex",
    "fake-kontakte"
  ],
  "mails": [
    "auftrag"
  ],
  "pages": [
    "neon-home",
    "neon-team",
    "fotobox-mika",
    "fotobox-login"
  ],
  "messages": [
    {
      "id": "m0",
      "conv": "ayla",
      "textId": "ayla.1"
    },
    {
      "id": "m1",
      "conv": "ayla",
      "textId": "ayla.2",
      "link": "neon-home"
    },
    {
      "id": "m2",
      "conv": "nyx",
      "textId": "nyx.hello"
    },
    {
      "id": "m3",
      "conv": "nyx",
      "textId": "nyx.verify",
      "choices": [
        "verify-match",
        "verify-mismatch"
      ]
    },
    {
      "id": "m4",
      "conv": "fake",
      "textId": "fake.1"
    },
    {
      "id": "m5",
      "conv": "fake",
      "textId": "fake.2",
      "choices": [
        "fake-reply",
        "fake-block"
      ]
    },
    {
      "id": "m6",
      "conv": "nyx",
      "textId": "nyx.fake.explain"
    },
    {
      "id": "m7",
      "conv": "nyx",
      "textId": "nyx.verify.ok"
    },
    {
      "id": "m8",
      "conv": "nyx",
      "textId": "nyx.kodex.1"
    },
    {
      "id": "m9",
      "conv": "nyx",
      "textId": "nyx.kodex.2",
      "choices": [
        "kodex-accept"
      ]
    },
    {
      "id": "m10",
      "conv": "nyx",
      "textId": "nyx.laptop"
    },
    {
      "id": "m11",
      "conv": "nyx",
      "textId": "nyx.m1.start"
    }
  ],
  "chosen": {
    "m5": "fake-block",
    "m3": "verify-match",
    "m9": "kodex-accept"
  },
  "unread": [
    "ayla",
    "nyx",
    "fake"
  ],
  "blocked": [
    "fake"
  ],
  "clues": [],
  "attempts": [],
  "flags": [
    "browser.visit:neon-home",
    "puzzle.solved:hidden-word",
    "name.chosen",
    "choice:fake-block",
    "choice:verify-match",
    "overlay.closed:reallife",
    "choice:kodex-accept",
    "overlay.closed:rank-0",
    "mail.action:auftrag"
  ],
  "overlay": null,
  "tip": "tip.desktop",
  "puzzle": {
    "id": "profile",
    "level": 0,
    "fails": 0,
    "totalFails": 0,
    "lastProgressAt": 1000,
    "offeredAtLevel": -1,
    "styleSuggested": false
  },
  "toast": null,
  "counter": 12,
  "beat": 8
};

/** Index `8` war damals der Beat `m3-profile`. */
export const SAVE_V1_BEAT_ID = 'm3-profile';
