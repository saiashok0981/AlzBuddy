// src/services/pictureService.js
import { picturesData } from "../data/picturesData";

export const pictureService = {
  getCategories: async () => {
    return picturesData.categories;
  },
  getPicturesByCategory: async (categoryId) => {
    return {
      category: picturesData.categories.find((c) => c.id === categoryId),
      pictures: picturesData.pictures[categoryId] || [],
    };
  },
};
