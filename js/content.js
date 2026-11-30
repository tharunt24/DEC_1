/**
 * ============================================================================
 * PERSONALIZED BIRTHDAY SURPRISE — CENTRAL CONTENT CONFIG
 * ============================================================================
 */

window.BIRTHDAY_CONFIG = {
  // Core Personal Details
  friendName: "Saranyu",
  yourName: "Tharun",
  birthdayDate: "01/12/2006",

  // --------------------------------------------------------------------------
  // PAGE 1: Birthday Welcome Screen
  // --------------------------------------------------------------------------
  page1: {
    eyebrow: "A Special Birthday Delivery For",
    subtitle:
      "A little pastel world made with love for my fav — because today celebrates the day you came into this world.",
    cards: [
      {
        icon: "🎀",
        title: "Born 01/12/2006",
        description: "Celebrating another bright, bold & beautiful year of you."
      },
      {
        icon: "💌",
        title: "Sealed With Love",
        description: "A heartfelt birthday letter waiting inside just for you."
      },
      {
        icon: "💛",
        title: "Memories & Thala",
        description: "Our favorite snaps, your iconic words & a special #7 surprise."
      }
    ]
  },

  // --------------------------------------------------------------------------
  // PAGE 2: The Surprise Screen
  // --------------------------------------------------------------------------
  page2: {
    heading: "Hehe! You thought that was all?",
    subtitle:
      "Nope, Saranyu! Your real birthday surprise is tucked right inside this little gift.",
    giftHint: "Tap the gift for a little wiggle!"
  },

  // --------------------------------------------------------------------------
  // PAGE 3: The Birthday Letter
  // --------------------------------------------------------------------------
  page3: {
    heading: "Dearest Saranyu,",
    paragraphs: [
      "Happie Happier Happiest bday my fav💕😚...Stay happie always!!",
      "Be strong , be bold , and always be a wonderful girl!🥰",
      "No matter what comes...I'll always there for youu darllzz!",
      "A friend, a best friend and what not!! once again happiest bday pretty!🫶🏻",
      "If you ask me : Do you stop loving me??",
      "my answer : DEFINITELY NOT 😁😂"
    ],
    signoff: "Forever your bestie,",
    signature: "Tharun"
  },

  // --------------------------------------------------------------------------
  // PAGE 4: Photos, Your Fav Words & Dhoni Surprise
  // --------------------------------------------------------------------------
  page4: {
    subtitle:
      "Snapshots, your iconic fav words, and one legendary Thala-style question.",

    // Polaroid Photo Gallery (4 uploaded photos — no captions or dates)
    photos: [
      { image: "assets/photos/photo-1.jpg", tint: "blue" },
      { image: "assets/photos/photo-2.jpg", tint: "pink" },
      { image: "assets/photos/photo-3.jpg", tint: "lavender" },
      { image: "assets/photos/photo-4.jpg", tint: "cream" }
    ],

    // Your Fav Words
    favWords: [
      { num: "01", phrase: "PODA NAYEE", color: "pink" },
      { num: "02", phrase: "NEE MOODU", color: "lavender" },
      { num: "03", phrase: "SERUPALA ADIPEN", color: "blue" },
      { num: "04", phrase: "KANNA", color: "cream" }
    ],

    // Special Feature: Saranya × Dhoni Mode
    dhoniSurprise: {
      senderName: "SARANYA:",
      question: "DO YOU STOP LOVING ME? 🥺",
      modeBadge: "DHONI MODE ACTIVATED 🦁💛",
      headline: "DEFINITELY NOT!!! 💛",
      subtext:
        "Once you're in my team, you're always in my team! No retirement from this love. 🥹💛",
      signature: "— YOUR THALA FOREVER ❤️",
      note: "A fictional Dhoni-inspired birthday interaction made with love by Tharun"
    }
  }
};
