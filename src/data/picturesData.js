// src/data/picturesData.js
export const picturesData = {
  categories: [
    { id: "famous", name: "Famous People", icon: "👤" },
    { id: "holidays", name: "Holidays & Emotions", icon: "🎉" },
    { id: "sports", name: "Sports", icon: "🏆" },
    { id: "nature", name: "Nature", icon: "🌸" },
    { id: "household", name: "Household Items", icon: "🏠" },
    { id: "history", name: "History", icon: "📜" },
    { id: "animals", name: "Animals", icon: "🐾" },
  ],

  pictures: {
    famous: [
      {
        id: "fp1",
        title: "Albert Einstein",
        description: "Theoretical physicist known for the theory of relativity.",
        imageUrl:
          "https://images.unsplash.com/photo-1557166378-80b3f2927350?auto=format&fit=crop&w=400&q=80",
        createdAt: "2025-08-16T00:00:00.000Z",
      },
      {
        id: "fp2",
        title: "Nelson Mandela",
        description:
          "Anti-apartheid revolutionary and former President of South Africa.",
        imageUrl:
          "https://images.unsplash.com/photo-1607554141739-03d1862f7c2b?auto=format&fit=crop&w=400&q=80",
        createdAt: "2025-08-16T00:00:00.000Z",
      },
      {
        id: "fp3",
        title: "Marie Curie",
        description:
          "Pioneer in radioactivity and the first woman to win a Nobel Prize.",
        imageUrl:
          "https://images.unsplash.com/photo-1548777121-5f0376d2afb4?auto=format&fit=crop&w=400&q=80",
        createdAt: "2025-08-16T00:00:00.000Z",
      },
      // ...continue with fp4 – fp25 as in your JSON
    ],

    holidays: [
      {
        id: "h1",
        title: "Christmas",
        description:
          "Celebration of the birth of Jesus Christ on December 25.",
        imageUrl:
          "https://upload.wikimedia.org/wikipedia/commons/6/6a/Christmas_tree_at_Night.jpg",
      },
      {
        id: "h2",
        title: "New Year's Eve",
        description: "Global celebration marking the end of the year.",
        imageUrl:
          "https://upload.wikimedia.org/wikipedia/commons/9/97/New_Years_Eve_Fireworks.jpg",
      },
      // ...h3 – h25 as in your JSON
    ],

    sports: [
      {
        id: "sports-1",
        title: "Soccer Ball",
        description: "Classic black and white soccer ball on grass field",
        imageUrl:
          "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=400&fit=crop",
        createdAt: "2024-01-01T00:00:00.000Z",
      },
      {
        id: "sports-2",
        title: "Basketball",
        description: "Orange basketball ready for the game",
        imageUrl:
          "https://images.unsplash.com/photo-1546519638-68e109498ffc?w=400&h=400&fit=crop",
        createdAt: "2024-01-01T00:00:00.000Z",
      },
      // ...sports-3, sports-4
    ],

    nature: [
      {
        id: "nature-1",
        title: "Mountain Lake",
        description: "Serene mountain lake reflecting snow-capped peaks",
        imageUrl:
          "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop",
        createdAt: "2024-01-01T00:00:00.000Z",
      },
      // ...nature-2 – nature-4
    ],

    household: [
      {
        id: "household-1",
        title: "Coffee Cup",
        description: "Warm cup of freshly brewed coffee with latte art",
        imageUrl:
          "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&h=400&fit=crop",
        createdAt: "2024-01-01T00:00:00.000Z",
      },
      // ...household-2 – household-4
    ],

    history: [
      {
        id: "history-1",
        title: "Ancient Pyramid",
        description: "Majestic Egyptian pyramid standing against desert landscape",
        imageUrl:
          "https://images.unsplash.com/photo-1539650116574-75c0c6d68295?w=400&h=400&fit=crop",
        createdAt: "2024-01-01T00:00:00.000Z",
      },
      // ...history-2 – history-4
    ],

    animals: [
      {
        id: "animals-1",
        title: "Golden Retriever",
        description: "Friendly golden retriever dog with beautiful golden coat",
        imageUrl:
          "https://images.unsplash.com/photo-1552053831-71594a27632d?w=400&h=400&fit=crop",
        createdAt: "2024-01-01T00:00:00.000Z",
      },
      // ...animals-2 – animals-4
    ],
  },
};
